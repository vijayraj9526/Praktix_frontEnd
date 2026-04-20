import apiClient from "./api";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const getRoles = () => apiClient.get("/roles").then((r) => r.data.data);

export const login = (email, password) =>
  apiClient.post("/login", { email, password }).then((r) => r.data);

export const register = (data) =>
  apiClient.post("/register", data).then((r) => r.data);

export const getMe = () => apiClient.get("/me").then((r) => r.data);

export const logout = () => apiClient.post("/logout").then((r) => r.data);

// ─── Programs ────────────────────────────────────────────────────────────────

export const getPrograms = (params = {}) =>
  apiClient.get("/programs", { params }).then((r) => r.data.data);

export const getProgramById = (id) =>
  apiClient.get(`/programs/by-id/${id}`).then((r) => r.data.data);

export const getProgramBySlug = (slug) =>
  apiClient.get(`/programs/${slug}`).then((r) => r.data.data);

export const getProgramCategories = (params = {}) =>
  apiClient.get("/programs/categories", { params }).then((r) => r.data.data);

// ─── CMS Pages (read-only) ────────────────────────────────────────────────────

export const getCmsPages = () =>
  apiClient.get("/cms/pages").then((r) => r.data.data);

export const getCmsPage = (key) =>
  apiClient.get(`/cms/pages/${key}`).then((r) => r.data.data);

// ─── Testimonials (read-only) ─────────────────────────────────────────────────

export const getTestimonials = (params = {}) =>
  apiClient.get("/cms/testimonials", { params }).then((r) => r.data.data);

// ─── Partners (read-only) ─────────────────────────────────────────────────────

export const getPartners = (params = {}) =>
  apiClient.get("/cms/partners", { params }).then((r) => r.data.data);

// ─── Statistics (read-only) ───────────────────────────────────────────────────

export const getStatistics = (params = {}) =>
  apiClient.get("/cms/statistics", { params }).then((r) => r.data.data);

// ─── Currency ─────────────────────────────────────────────────────────────────

export const detectCurrency = () =>
  apiClient.get("/currency/detect").then((r) => r.data);

export const getCurrencyRates = () =>
  apiClient.get("/currency/rates").then((r) => r.data.data);

export const convertPrice = (amount, currencyCode) =>
  apiClient
    .post("/currency/convert", { amount, currency_code: currencyCode })
    .then((r) => r.data);

// ─── Experts ─────────────────────────────────────────────────────────────────

export const getApprovedExperts = () =>
  apiClient.get("/experts/approved").then((r) => r.data.data);

export const submitExpert = (formData) =>
  apiClient
    .post("/experts/submit", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const getExpertProfile = () =>
  apiClient.get("/experts/profile").then((r) => r.data);

export const updateExpertProfile = (data) =>
  apiClient.put("/experts/profile", data).then((r) => r.data);

export const getExpertApplications = () =>
  apiClient.get("/experts/applications").then((r) => r.data);

// ─── Partnerships ─────────────────────────────────────────────────────────────

export const submitPartnership = (formData) =>
  apiClient
    .post("/partnerships/submit", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

// ─── Program normalizer (API → ApplyFlowModal shape) ─────────────────────────
// Converts a raw API program object to the shape ApplyFlowModal expects.
export const normalizeProgram = (p) => {
  if (!p) return null;
  const price = p.discount_price || p.base_price || 0;
  return {
    id: p.id,
    name: p.title,
    price: parseFloat(price),
    includes: Array.isArray(p.deliverables) ? p.deliverables : [],
    deliverable: Array.isArray(p.outcomes) ? (p.outcomes[0] || "") : "",
    cover: p.hero_image_url || p.card_image_url || "",
    categoryLabel: p.category?.name || "",
    careers: Array.isArray(p.career_roles) ? p.career_roles : [],
    level: p.level || "Professional",
    duration: p.duration || "3–4 Months",
    intakes: p.frequency || "4 Intakes / Year",
  };
};

// ─── General Inquiries ────────────────────────────────────────────────────────

export const submitInquiry = (data) =>
  apiClient.post("/inquiries/submit", data).then((r) => r.data);

// ─── User Profile ─────────────────────────────────────────────────────────────

export const getProfile = () => apiClient.get("/profile").then((r) => r.data);

export const updateProfile = (data) =>
  apiClient.put("/profile", data).then((r) => r.data);

export const changePassword = (data) =>
  apiClient.put("/profile/password", data).then((r) => r.data);

export const getMessages = () =>
  apiClient.get("/profile/messages").then((r) => r.data);

export const markMessageAsRead = (id) =>
  apiClient.patch(`/profile/messages/${id}/read`).then((r) => r.data);

export const replyToMessage = (id, messageBody) =>
  apiClient
    .post(`/profile/messages/${id}/reply`, { message_body: messageBody })
    .then((r) => r.data);

export const validateReferralCode = (data) =>
  apiClient.post("/referral/validate", data).then((r) => r.data);

export const getReferrals = () =>
  apiClient.get("/profile/referrals").then((r) => r.data);

// ─── Checkout ─────────────────────────────────────────────────────────────────

/**
 * Initiates a checkout session.
 * Returns { order_number, redirect_url } — frontend must redirect the user to redirect_url.
 */
export const createCheckout = (data) =>
  apiClient.post("/checkout", data).then((r) => r.data);

export const getPaymentStatus = (orderNumber) =>
  apiClient.get(`/payment/status/${orderNumber}`).then((r) => r.data);

// ─── Summer Programs ──────────────────────────────────────────────────────────

export const getSummerPrograms = (params = {}) =>
  apiClient
    .get("/summer-programs", { params })
    .then((r) => r.data.data || r.data);

// ─── Jobs ─────────────────────────────────────────────────────────────────────

export const getJobs = (params = {}) =>
  apiClient.get("/jobs", { params }).then((r) => r.data);

export const getJobBySlug = (slug) =>
  apiClient.get(`/jobs/${slug}`).then((r) => r.data);

export const applyToJob = (slug, formData) =>
  apiClient
    .post(`/jobs/${slug}/apply`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

// ─── Training ─────────────────────────────────────────────────────────────────

export const getTrainings = (params = {}) =>
  apiClient.get("/training", { params }).then((r) => r.data);

export const getTrainingBySlug = (slug) =>
  apiClient.get(`/training/${slug}`).then((r) => r.data);

export const applyToTraining = (slug, data) =>
  apiClient
    .post(`/training/${slug}/apply`, data, {
      headers: data instanceof FormData ? { "Content-Type": "multipart/form-data" } : {},
    })
    .then((r) => r.data);

// ─── Ausbildung ───────────────────────────────────────────────────────────────

export const getAusbildungen = (params = {}) =>
  apiClient.get("/ausbildung", { params }).then((r) => r.data);

export const getAusbildungBySlug = (slug) =>
  apiClient.get(`/ausbildung/${slug}`).then((r) => r.data);

export const applyToAusbildung = (slug, data) =>
  apiClient
    .post(`/ausbildung/${slug}/apply`, data, {
      headers: data instanceof FormData ? { "Content-Type": "multipart/form-data" } : {},
    })
    .then((r) => r.data);

// ─── Applicant Profile ────────────────────────────────────────────────────────

export const getApplicantProfile = () =>
  apiClient.get("/applicant/profile").then((r) => r.data);

export const createApplicantProfile = (data) =>
  apiClient.post("/applicant/profile", data).then((r) => r.data);

export const updateApplicantProfile = (data) =>
  apiClient.put("/applicant/profile", data).then((r) => r.data);

export const uploadApplicantCv = (formData) =>
  apiClient
    .post("/applicant/cv", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const getMyApplications = () =>
  apiClient.get("/applicant/applications").then((r) => r.data);

// ─── Enrollments ─────────────────────────────────────────────────────────────

export const createEnrollment = (data) =>
  apiClient.post("/enrollments", data).then((r) => r.data);

export const getEnrollments = () =>
  apiClient.get("/enrollments").then((r) => r.data);

export const getEnrollmentById = (id) =>
  apiClient.get(`/enrollments/${id}`).then((r) => r.data);

export const getStudentProfile = () =>
  apiClient.get("/student/profile").then((r) => r.data);

export const updateStudentProfile = (data) =>
  apiClient.put("/student/profile", data).then((r) => r.data);
