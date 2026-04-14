const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".main-nav");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");
  });
}

const loanForm = document.querySelector("#loanForm");
const formMessage = document.querySelector("#formMessage");

if (loanForm && formMessage) {
  const supabaseConfig = window.SUPABASE_CONFIG || {};
  const supabaseReady =
    Boolean(window.supabase) &&
    Boolean(supabaseConfig.url) &&
    Boolean(supabaseConfig.anonKey);

  const supabaseClient = supabaseReady
    ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.anonKey)
    : null;
  const submitButton = loanForm.querySelector('button[type="submit"]');
  let isSubmitting = false;

  const setFormMessage = (message, color) => {
    formMessage.textContent = message;
    formMessage.style.color = color;
  };

  loanForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!supabaseClient) {
      setFormMessage(
        "Form is ready, but Supabase is not configured yet. Add credentials in js/supabase-config.js.",
        "#b45309"
      );
      return;
    }

    const formData = new FormData(loanForm);
    const parsedLoanAmount = Number(formData.get("amount"));
    const payload = {
      full_name: String(formData.get("name") || "").trim(),
      mobile_number: String(formData.get("phone") || "").trim(),
      loan_amount: Number.isFinite(parsedLoanAmount) ? parsedLoanAmount : NaN,
      message: String(formData.get("message") || "").trim(),
    };

    if (!payload.full_name || !payload.mobile_number || !payload.loan_amount) {
      setFormMessage("Please fill all required fields correctly.", "#b91c1c");
      return;
    }

    try {
      isSubmitting = true;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
      }
      setFormMessage("Saving your enquiry...", "#1f3f67");

      const { data, error } = await supabaseClient
        .from(supabaseConfig.table || "loan_enquiries")
        .insert([payload])
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      const referenceId = data && data.id ? ` Ref ID: ${data.id}` : "";
      setFormMessage(
        `Thank you. Your enquiry was submitted successfully.${referenceId}`,
        "#0f766e"
      );
      loanForm.reset();
    } catch (err) {
      setFormMessage(
        `Unable to submit enquiry now. ${err.message || "Please try again shortly."}`,
        "#b91c1c"
      );
      console.error("Supabase insert error:", err);
    } finally {
      isSubmitting = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Enquiry";
      }
    }
  });
}
