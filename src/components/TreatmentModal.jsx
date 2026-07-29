import { useEffect, useState } from "react";

const emptyTreatment = {
  // Main English treatment record
  disease_name: "",
  crop_type: "tomato",
  severity_level: "mild",
  pesticide_name: "",
  dosage_mild: "",
  dosage_moderate: "",
  dosage_severe: "",
  application_timing: "",
  safety_instructions: "",
  pre_harvest_interval_days: 0,
  source_reference: "",

  // Nepali translation record
  disease_name_translated: "",
  treatment_instructions_translated: "",
  safety_warnings_translated: "",
};

function TreatmentModal({
  open,
  treatment,
  saving,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(
    emptyTreatment
  );

  const isEditing = Boolean(treatment?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (treatment) {
      setForm({
        ...emptyTreatment,

        ...treatment,

        // Support translation fields returned
        // directly by the backend.
        disease_name_translated:
          treatment.disease_name_translated ||
          treatment.translation_ne
            ?.disease_name_translated ||
          "",

        treatment_instructions_translated:
          treatment
            .treatment_instructions_translated ||
          treatment.translation_ne
            ?.treatment_instructions_translated ||
          "",

        safety_warnings_translated:
          treatment.safety_warnings_translated ||
          treatment.translation_ne
            ?.safety_warnings_translated ||
          "",
      });
    } else {
      setForm(emptyTreatment);
    }
  }, [open, treatment]);

  if (!open) {
    return null;
  }

  function updateField(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,

      [name]:
        name ===
        "pre_harvest_interval_days"
          ? Number(value)
          : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedForm = {
      ...form,

      disease_name:
        form.disease_name.trim(),

      pesticide_name:
        form.pesticide_name.trim(),

      dosage_mild:
        form.dosage_mild.trim(),

      dosage_moderate:
        form.dosage_moderate.trim(),

      dosage_severe:
        form.dosage_severe.trim(),

      application_timing:
        form.application_timing.trim(),

      safety_instructions:
        form.safety_instructions.trim(),

      source_reference:
        form.source_reference.trim(),

      disease_name_translated:
        form.disease_name_translated.trim(),

      treatment_instructions_translated:
        form
          .treatment_instructions_translated
          .trim(),

      safety_warnings_translated:
        form.safety_warnings_translated.trim(),

      pre_harvest_interval_days: Number(
        form.pre_harvest_interval_days
      ),
    };

    onSave(normalizedForm);
  }

  function handleBackgroundClick(event) {
    if (
      event.target === event.currentTarget &&
      !saving
    ) {
      onClose();
    }
  }

  return (
    <div
      className="modal-background"
      onMouseDown={handleBackgroundClick}
    >
      <form
        className="treatment-modal"
        onSubmit={handleSubmit}
      >
        <header className="modal-header">
          <div>
            <h2>
              {isEditing
                ? "Edit Treatment"
                : "Add Treatment"}
            </h2>

            <p>
              Enter treatment information in
              English and Nepali.
            </p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close treatment form"
          >
            ×
          </button>
        </header>

        <div className="modal-form-grid">
          {/* =====================================
              DISEASE NAME: ENGLISH + NEPALI
          ====================================== */}

          <div className="treatment-language-title full-width-field">
            <h3>Disease information</h3>

            <p>
              Enter the disease name in both
              languages.
            </p>
          </div>

          <label className="treatment-english-field">
            <span className="language-field-label">
              Disease Name
              <span className="language-badge">
                English
              </span>
            </span>

            <input
              name="disease_name"
              value={form.disease_name}
              onChange={updateField}
              placeholder="Example: Tomato Late Blight"
              disabled={isEditing || saving}
              required
            />
          </label>

          <label
            className="treatment-nepali-field"
            lang="ne"
          >
            <span className="language-field-label">
              रोगको नाम
              <span className="language-badge language-badge-nepali">
                नेपाली
              </span>
            </span>

            <input
              name="disease_name_translated"
              value={
                form.disease_name_translated
              }
              onChange={updateField}
              placeholder="उदाहरण: गोलभेडाको पछौटे डढुवा"
              disabled={saving}
              lang="ne"
              required
            />
          </label>

          {/* =====================================
              BASIC INFORMATION
          ====================================== */}

          <label>
            Crop Type

            <select
              name="crop_type"
              value={form.crop_type}
              onChange={updateField}
              disabled={isEditing || saving}
              required
            >
              <option value="tomato">
                🍅 Tomato
              </option>

              <option value="potato">
                🥔 Potato
              </option>

              <option value="bell_pepper">
                🫑 Bell Pepper
              </option>
            </select>
          </label>

          <label>
            Severity Level

            <select
              name="severity_level"
              value={form.severity_level}
              onChange={updateField}
              disabled={isEditing || saving}
              required
            >
              <option value="mild">
                Mild
              </option>

              <option value="moderate">
                Moderate
              </option>

              <option value="severe">
                Severe
              </option>
            </select>
          </label>

          <label className="full-width-field">
            Pesticide Name

            <input
              name="pesticide_name"
              value={form.pesticide_name}
              onChange={updateField}
              placeholder="Example: Mancozeb 75% WP"
              disabled={saving}
              required
            />
          </label>

          {/* =====================================
              DOSAGE
          ====================================== */}

          <div className="treatment-language-title full-width-field">
            <h3>Dosage information</h3>

            <p>
              Enter the dosage for every severity
              level.
            </p>
          </div>

          <label>
            Mild Dosage

            <input
              name="dosage_mild"
              value={form.dosage_mild}
              onChange={updateField}
              placeholder="Example: 2g per 1L water"
              disabled={saving}
              required
            />
          </label>

          <label>
            Moderate Dosage

            <input
              name="dosage_moderate"
              value={form.dosage_moderate}
              onChange={updateField}
              placeholder="Example: 3g per 1L water"
              disabled={saving}
              required
            />
          </label>

          <label>
            Severe Dosage

            <input
              name="dosage_severe"
              value={form.dosage_severe}
              onChange={updateField}
              placeholder="Example: 4g per 1L water"
              disabled={saving}
              required
            />
          </label>

          <label>
            Pre-Harvest Interval (days)

            <input
              type="number"
              name="pre_harvest_interval_days"
              min="0"
              value={
                form.pre_harvest_interval_days
              }
              onChange={updateField}
              disabled={saving}
              required
            />
          </label>

          {/* =====================================
              APPLICATION INSTRUCTIONS
          ====================================== */}

          <div className="treatment-language-title full-width-field">
            <h3>Application instructions</h3>

            <p>
              Enter application instructions in
              English and Nepali.
            </p>
          </div>

          <label className="treatment-english-field">
            <span className="language-field-label">
              Application Timing
              <span className="language-badge">
                English
              </span>
            </span>

            <textarea
              name="application_timing"
              value={form.application_timing}
              onChange={updateField}
              placeholder="Example: Spray every 7 days"
              disabled={saving}
              rows="4"
              required
            />
          </label>

          <label
            className="treatment-nepali-field"
            lang="ne"
          >
            <span className="language-field-label">
              प्रयोग गर्ने समय र निर्देशन
              <span className="language-badge language-badge-nepali">
                नेपाली
              </span>
            </span>

            <textarea
              name="treatment_instructions_translated"
              value={
                form
                  .treatment_instructions_translated
              }
              onChange={updateField}
              placeholder="उदाहरण: प्रत्येक ७ दिनमा छर्कनुहोस्"
              disabled={saving}
              rows="4"
              lang="ne"
              required
            />
          </label>

          {/* =====================================
              SAFETY INSTRUCTIONS
          ====================================== */}

          <div className="treatment-language-title full-width-field">
            <h3>Safety information</h3>

            <p>
              Enter safety information in both
              languages.
            </p>
          </div>

          <label className="treatment-english-field">
            <span className="language-field-label">
              Safety Instructions
              <span className="language-badge">
                English
              </span>
            </span>

            <textarea
              name="safety_instructions"
              value={form.safety_instructions}
              onChange={updateField}
              placeholder="Example: Wear gloves and a protective mask"
              disabled={saving}
              rows="4"
              required
            />
          </label>

          <label
            className="treatment-nepali-field"
            lang="ne"
          >
            <span className="language-field-label">
              सुरक्षा निर्देशन
              <span className="language-badge language-badge-nepali">
                नेपाली
              </span>
            </span>

            <textarea
              name="safety_warnings_translated"
              value={
                form.safety_warnings_translated
              }
              onChange={updateField}
              placeholder="उदाहरण: पञ्जा र सुरक्षात्मक मास्क लगाउनुहोस्"
              disabled={saving}
              rows="4"
              lang="ne"
              required
            />
          </label>

          {/* =====================================
              SOURCE
          ====================================== */}

          <label className="full-width-field">
            Source Reference

            <input
              name="source_reference"
              value={form.source_reference}
              onChange={updateField}
              disabled={isEditing || saving}
              placeholder="FAO or agricultural source"
              required
            />
          </label>
        </div>

        {isEditing && (
          <div className="modal-information">
            Disease, crop, severity and source
            cannot be changed because they identify
            the treatment record. Treatment details
            and Nepali translations can be updated.
          </div>
        )}

        <footer className="modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Add Treatment"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default TreatmentModal;