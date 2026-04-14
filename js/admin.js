const enquiryCards = document.querySelector("#enquiryCards");
const adminMessage = document.querySelector("#adminMessage");
const refreshEnquiriesButton = document.querySelector("#refreshEnquiries");

if (enquiryCards && adminMessage) {
  const supabaseConfig = window.SUPABASE_CONFIG || {};
  const supabaseReady =
    Boolean(window.supabase) &&
    Boolean(supabaseConfig.url) &&
    Boolean(supabaseConfig.anonKey);

  const supabaseClient = supabaseReady
    ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.anonKey)
    : null;

  const setAdminMessage = (message, color) => {
    adminMessage.textContent = message;
    adminMessage.style.color = color;
  };

  const formatDateTime = (value) => {
    if (!value) {
      return "N/A";
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const buildCard = (row) => {
    const card = document.createElement("article");
    card.className = "card warm-card enquiry-card";
    card.dataset.enquiryId = String(row.id ?? "");

    const isRead = row.is_read === true || Boolean(row.read_at);
    const statusClass = isRead ? "read" : "unread";
    const statusLabel = isRead ? "Read" : "Unread";
    const submittedOn = row.submitted_at || row.created_at || null;

    card.innerHTML = `
      <div class="enquiry-head">
        <h3>Enquiry #${row.id ?? "N/A"}</h3>
        <span class="status-pill ${statusClass}">${statusLabel}</span>
      </div>
      <p><strong>Full Name:</strong> ${row.full_name || "-"}</p>
      <p><strong>Mobile Number:</strong> ${row.mobile_number || "-"}</p>
      <p><strong>Loan Amount:</strong> ${row.loan_amount ?? "-"}</p>
      <p><strong>Message:</strong> ${row.message || "-"}</p>
      <p><strong>Submitted:</strong> ${formatDateTime(submittedOn)}</p>
    `;

    return card;
  };

  const markRowsAsRead = async (rows) => {
    if (!rows.length || !supabaseClient) {
      return 0;
    }

    const sample = rows[0] || {};
    const hasIsReadColumn = Object.prototype.hasOwnProperty.call(sample, "is_read");
    const hasReadAtColumn = Object.prototype.hasOwnProperty.call(sample, "read_at");

    if (!hasIsReadColumn && !hasReadAtColumn) {
      return 0;
    }

    const unreadRows = rows.filter((row) => {
      const isRead = row.is_read === true || Boolean(row.read_at);
      return !isRead && typeof row.id !== "undefined" && row.id !== null;
    });

    if (!unreadRows.length) {
      return 0;
    }

    const updatePayload = {};
    if (hasIsReadColumn) {
      updatePayload.is_read = true;
    }
    if (hasReadAtColumn) {
      updatePayload.read_at = new Date().toISOString();
    }

    const unreadIds = unreadRows.map((row) => row.id);

    const { error } = await supabaseClient
      .from(supabaseConfig.table || "loan_enquiries")
      .update(updatePayload)
      .in("id", unreadIds);

    if (error) {
      throw error;
    }

    unreadIds.forEach((id) => {
      const card = enquiryCards.querySelector(`[data-enquiry-id="${id}"]`);
      if (!card) {
        return;
      }
      const pill = card.querySelector(".status-pill");
      if (!pill) {
        return;
      }
      pill.classList.remove("unread");
      pill.classList.add("read");
      pill.textContent = "Read";
    });

    return unreadIds.length;
  };

  const loadEnquiries = async () => {
    if (!supabaseClient) {
      setAdminMessage(
        "Supabase is not configured. Add credentials in js/supabase-config.js.",
        "#b45309"
      );
      return;
    }

    setAdminMessage("Loading enquiries...", "#1f3f67");
    enquiryCards.innerHTML = "";

    try {
      const { data, error } = await supabaseClient
        .from(supabaseConfig.table || "loan_enquiries")
        .select("*")
        .order("id", { ascending: false });

      if (error) {
        throw error;
      }

      const rows = Array.isArray(data) ? data : [];

      if (!rows.length) {
        enquiryCards.innerHTML = '<p class="card warm-card">No enquiries found.</p>';
        setAdminMessage("No enquiries available.", "#1f3f67");
        return;
      }

      const cardsFragment = document.createDocumentFragment();
      rows.forEach((row) => {
        cardsFragment.appendChild(buildCard(row));
      });
      enquiryCards.appendChild(cardsFragment);

      const markedCount = await markRowsAsRead(rows);
      const readNote =
        markedCount > 0
          ? ` Loaded ${rows.length} enquiries. Marked ${markedCount} as read.`
          : ` Loaded ${rows.length} enquiries.`;
      setAdminMessage(`Dashboard updated.${readNote}`, "#0f766e");
    } catch (err) {
      setAdminMessage(
        `Unable to load enquiries. ${err.message || "Please try again shortly."}`,
        "#b91c1c"
      );
      console.error("Supabase admin fetch error:", err);
    }
  };

  if (refreshEnquiriesButton) {
    refreshEnquiriesButton.addEventListener("click", () => {
      loadEnquiries();
    });
  }

  loadEnquiries();
}
