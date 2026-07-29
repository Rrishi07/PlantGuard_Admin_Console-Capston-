import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import TreatmentModal from "../components/TreatmentModal";
import { useToast } from "../context/ToastContext";
import {
  createTreatment,
  deactivateTreatment,
  getApiError,
  getTreatments,
  reactivateTreatment,
  updateTreatment,
} from "../services/api";

function cleanName(value = "") {
  return value
    .replaceAll("__", " ")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function getCropInformation(cropType) {
  const crops = {
    tomato: {
      icon: "",
      name: "Tomato",
    },
    potato: {
      icon: "",
      name: "Potato",
    },
    bell_pepper: {
      icon: "",
      name: "Bell Pepper",
    },
  };

  return (
    crops[cropType] || {
      icon: "🌱",
      name: cleanName(cropType),
    }
  );
}

function getDisplayedDosage(treatment) {
  if (treatment.severity_level === "mild") {
    return treatment.dosage_mild;
  }

  if (
    treatment.severity_level === "severe"
  ) {
    return treatment.dosage_severe;
  }

  return treatment.dosage_moderate;
}

function TreatmentsPage() {
  const { showToast } = useToast();

  const [treatments, setTreatments] =
    useState([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] =
    useState("");
  const [cropFilter, setCropFilter] =
    useState("all");

  const [modalOpen, setModalOpen] =
    useState(false);
  const [selectedTreatment, setSelectedTreatment] =
    useState(null);
  const [saving, setSaving] =
    useState(false);

  const [confirmationTreatment, setConfirmationTreatment] =
    useState(null);
  const [changingStatus, setChangingStatus] =
    useState(false);

  const loadTreatments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getTreatments();

      setTreatments(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "Unable to load treatments."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTreatments();
  }, [loadTreatments]);

  const filteredTreatments = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return treatments.filter((treatment) => {
      const matchesCrop =
        cropFilter === "all" ||
        treatment.crop_type === cropFilter;

      const matchesSearch =
        !search ||
        treatment.disease_name
          ?.toLowerCase()
          .includes(search) ||
        treatment.pesticide_name
          ?.toLowerCase()
          .includes(search) ||
        treatment.crop_type
          ?.toLowerCase()
          .includes(search);

      return matchesCrop && matchesSearch;
    });
  }, [
    treatments,
    searchTerm,
    cropFilter,
  ]);

  function openAddModal() {
    setSelectedTreatment(null);
    setModalOpen(true);
  }

  function openEditModal(treatment) {
    setSelectedTreatment(treatment);
    setModalOpen(true);
  }

  function closeModal() {
    if (!saving) {
      setModalOpen(false);
      setSelectedTreatment(null);
    }
  }

  async function saveTreatment(formData) {
    setSaving(true);

    try {
      if (selectedTreatment?.id) {
        // Only send fields accepted by
        // TreatmentUpdateRequest.
        const updateData = {
          pesticide_name:
            formData.pesticide_name,
          dosage_mild:
            formData.dosage_mild,
          dosage_moderate:
            formData.dosage_moderate,
          dosage_severe:
            formData.dosage_severe,
          application_timing:
            formData.application_timing,
          safety_instructions:
            formData.safety_instructions,
          pre_harvest_interval_days:
            Number(
              formData.pre_harvest_interval_days
            ),
        };

        await updateTreatment(
          selectedTreatment.id,
          updateData
        );

        showToast(
          "Treatment updated successfully.",
          "success"
        );
      } else {
        const createData = {
          disease_name:
            formData.disease_name.trim(),
          crop_type:
            formData.crop_type,
          severity_level:
            formData.severity_level,
          pesticide_name:
            formData.pesticide_name.trim(),
          dosage_mild:
            formData.dosage_mild.trim(),
          dosage_moderate:
            formData.dosage_moderate.trim(),
          dosage_severe:
            formData.dosage_severe.trim(),
          application_timing:
            formData.application_timing.trim(),
          safety_instructions:
            formData.safety_instructions.trim(),
          pre_harvest_interval_days:
            Number(
              formData.pre_harvest_interval_days
            ),
          source_reference:
            formData.source_reference.trim(),
        };

        await createTreatment(createData);

        showToast(
          "Treatment created successfully.",
          "success"
        );
      }

      closeModal();
      await loadTreatments();
    } catch (requestError) {
      showToast(
        getApiError(
          requestError,
          "Failed to save the treatment."
        ),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  function requestStatusChange(treatment) {
    setConfirmationTreatment(treatment);
  }

  async function confirmStatusChange() {
    if (!confirmationTreatment) {
      return;
    }

    setChangingStatus(true);

    try {
      if (confirmationTreatment.is_active) {
        await deactivateTreatment(
          confirmationTreatment.id
        );
      } else {
        await reactivateTreatment(
          confirmationTreatment.id
        );
      }

      const newActiveStatus =
        !confirmationTreatment.is_active;

      setTreatments((currentTreatments) =>
        currentTreatments.map((treatment) =>
          treatment.id ===
          confirmationTreatment.id
            ? {
                ...treatment,
                is_active: newActiveStatus,
              }
            : treatment
        )
      );

      showToast(
        newActiveStatus
          ? "Treatment activated successfully."
          : "Treatment deactivated successfully.",
        "success"
      );

      setConfirmationTreatment(null);
    } catch (requestError) {
      showToast(
        getApiError(
          requestError,
          "Failed to update treatment status."
        ),
        "error"
      );
    } finally {
      setChangingStatus(false);
    }
  }

  if (loading) {
    return (
      <LoadingState message="Loading treatment records..." />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadTreatments}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Treatment Records"
        description={`${treatments.length} FAO-aligned disease-treatment records`}
        action={
          <button
            type="button"
            className="primary-button"
            onClick={openAddModal}
          >
            + Add Treatment
          </button>
        }
      />

      <section className="panel-card table-panel">
        <div className="table-filter-bar">
          <div className="search-box">
            <span>⌕</span>

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search disease, crop or pesticide..."
            />
          </div>

          <div className="filter-tabs">
            {[
              ["all", "All"],
              ["tomato", "🍅 Tomato"],
              ["potato", "🥔 Potato"],
              [
                "bell_pepper",
                "🫑 Bell Pepper",
              ],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  cropFilter === value
                    ? "filter-tab-active"
                    : ""
                }
                onClick={() =>
                  setCropFilter(value)
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredTreatments.length === 0 ? (
          <EmptyState
            title="No treatment records found"
            message="Try changing the filters or add a new treatment."
          />
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Disease</th>
                  <th>Crop</th>
                  <th>Severity</th>
                  <th>Pesticide</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTreatments.map(
                  (treatment) => {
                    const crop =
                      getCropInformation(
                        treatment.crop_type
                      );

                    return (
                      <tr key={treatment.id}>
                        <td>
                          <strong>
                            {cleanName(
                              treatment.disease_name
                            )}
                          </strong>

                          <small className="table-secondary-text">
                            {
                              treatment.disease_name
                            }
                          </small>
                        </td>

                        <td>
                          <span className="neutral-badge">
                            {crop.icon}{" "}
                            {crop.name}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`severity-badge severity-${treatment.severity_level}`}
                          >
                            {cleanName(
                              treatment.severity_level
                            )}
                          </span>
                        </td>

                        <td>
                          <strong>
                            {treatment.pesticide_name}
                          </strong>

                          <small className="table-secondary-text">
                            {getDisplayedDosage(
                              treatment
                            ) || "No dosage"}
                          </small>
                        </td>

                        <td>
                          <span
                            className={
                              treatment.is_active
                                ? "status-badge status-active"
                                : "status-badge status-inactive"
                            }
                          >
                            {treatment.is_active
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="small-edit-button"
                              onClick={() =>
                                openEditModal(
                                  treatment
                                )
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className={
                                treatment.is_active
                                  ? "small-danger-button"
                                  : "small-success-button"
                              }
                              onClick={() =>
                                requestStatusChange(
                                  treatment
                                )
                              }
                            >
                              {treatment.is_active
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <TreatmentModal
        open={modalOpen}
        treatment={selectedTreatment}
        saving={saving}
        onSave={saveTreatment}
        onClose={closeModal}
      />

      <ConfirmDialog
        open={Boolean(confirmationTreatment)}
        title={
          confirmationTreatment?.is_active
            ? "Deactivate treatment?"
            : "Activate treatment?"
        }
        message={
          confirmationTreatment?.is_active
            ? `Deactivate ${cleanName(
                confirmationTreatment?.disease_name
              )}? Farmers will no longer receive this treatment record.`
            : `Activate ${cleanName(
                confirmationTreatment?.disease_name
              )}? It will become available again.`
        }
        confirmText={
          confirmationTreatment?.is_active
            ? "Deactivate"
            : "Activate"
        }
        type={
          confirmationTreatment?.is_active
            ? "danger"
            : "success"
        }
        loading={changingStatus}
        onConfirm={confirmStatusChange}
        onCancel={() =>
          !changingStatus &&
          setConfirmationTreatment(null)
        }
      />
    </>
  );
}

export default TreatmentsPage;