"use strict";

(() => {
  const STORAGE_KEY = "kopi-nusa-preferensi-kontak";
  const PREVIEW_AWAL = "Data form akan muncul setelah form valid dikirim.";

  const form = document.querySelector("#form-kontak");
  const preview = document.querySelector("#preview-form");
  const formFeedback = document.querySelector("#form-feedback");

  if (!form || !preview || !formFeedback) {
    return;
  }

  const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"]
    .map((id) => document.querySelector(`#${id}`))
    .filter(Boolean);
  const topikInputs = Array.from(form.querySelectorAll('input[name="topik"]'));
  const waktuInputs = Array.from(form.querySelectorAll('input[name="waktu"]'));
  const topikGroup = document.querySelector("#topik-group");
  const topikError = document.querySelector("#topik-error");
  const paketSelect = document.querySelector("#paket");
  const tombolSimpan = document.querySelector("#simpan-preferensi");
  const tombolHapus = document.querySelector("#hapus-preferensi");
  const preferensiStatus = document.querySelector("#preferensi-status");

  const PESAN = {
    nama: {
      valueMissing: "Nama wajib diisi.",
      tooShort: "Nama minimal 3 karakter.",
    },
    email: {
      valueMissing: "Email wajib diisi.",
      typeMismatch: "Format email belum benar, contoh: nama@email.com.",
    },
    telepon: {
      patternMismatch: "Format nomor telepon belum sesuai. Contoh: 081234567890.",
    },
    paket: {
      valueMissing: "Pilih paket yang diminati.",
    },
    pesan: {
      valueMissing: "Pesan wajib diisi.",
      tooShort: "Pesan minimal 20 karakter.",
    },
    setuju: {
      valueMissing: "Konfirmasi persetujuan wajib dicentang.",
    },
  };

  function getFieldError(field) {
    const pesan = PESAN[field.id] || {};
    const validity = field.validity;
    const kosong =
      field.type === "checkbox" ? !field.checked : field.value.trim() === "";

    if (field.required && kosong) {
      return pesan.valueMissing || "Bagian ini wajib diisi.";
    }
    if (kosong) {
      return "";
    }
    if (validity.typeMismatch) {
      return pesan.typeMismatch || "Format data belum sesuai.";
    }

    const terlaluPendek =
      validity.tooShort ||
      (field.minLength > 0 && field.value.length < field.minLength);
    if (terlaluPendek) {
      return pesan.tooShort || `Isi minimal ${field.minLength} karakter.`;
    }
    if (validity.patternMismatch) {
      return pesan.patternMismatch || "Format belum sesuai contoh yang diminta.";
    }
    return "";
  }

  function tampilkanError(field, pesan) {
    const error = document.querySelector(`#${field.id}-error`);

    field.setCustomValidity(pesan);
    field.setAttribute("aria-invalid", pesan ? "true" : "false");

    if (error) {
      error.textContent = pesan;
    }
  }

  function validasiField(field) {
    field.setCustomValidity("");
    const pesan = getFieldError(field);
    tampilkanError(field, pesan);
    return pesan === "";
  }

  function validasiTopik() {
    const valid = topikInputs.some((input) => input.checked);
    const pesan = valid ? "" : "Pilih topik pertanyaan.";

    topikError.textContent = pesan;
    topikGroup.classList.toggle("is-invalid", !valid);
    topikInputs.forEach((input) =>
      input.setAttribute("aria-invalid", valid ? "false" : "true")
    );
    return valid;
  }

  function resetError(field) {
    field.setCustomValidity("");
    field.setAttribute("aria-invalid", "false");
    const error = document.querySelector(`#${field.id}-error`);
    if (error) {
      error.textContent = "";
    }
  }

  function setFeedback(teks, sukses = false) {
    formFeedback.textContent = teks;
    formFeedback.classList.toggle("success", sukses);
  }

  function setStatusPreferensi(teks, sukses = true) {
    preferensiStatus.textContent = teks;
    preferensiStatus.classList.toggle("success", sukses);
  }

  function tampilkanPreview() {
    const data = new FormData(form);

    preview.textContent = [
      `Nama: ${data.get("nama")}`,
      `Email: ${data.get("email")}`,
      `WhatsApp: ${data.get("telepon") || "-"}`,
      `Paket: ${data.get("paket")}`,
      `Topik: ${data.get("topik")}`,
      `Waktu kontak: ${data.get("waktu") || "-"}`,
      `Pesan: ${data.get("pesan")}`,
      `Persetujuan: ${data.get("setuju") ? "Ya" : "Tidak"}`,
    ].join("\n");

    setFeedback("Form valid. Preview berhasil dibuat.", true);
  }

  function pilihRadio(inputs, nilai) {
    const target = inputs.find((input) => input.value === nilai);
    if (target) {
      target.checked = true;
    }
  }

  function simpanPreferensi() {
    const data = new FormData(form);
    const preferensi = {
      paket: data.get("paket") || "",
      topik: data.get("topik") || "",
      waktu: data.get("waktu") || "",
      updatedAt: new Date().toISOString(),
    };

    if (!preferensi.paket && !preferensi.topik && !preferensi.waktu) {
      setStatusPreferensi("Pilih paket, topik, atau waktu kontak terlebih dahulu.", false);
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
      setStatusPreferensi("Preferensi tersimpan di browser ini.");
    } catch (error) {
      console.warn("Preferensi tidak bisa disimpan.", error);
      setStatusPreferensi("Preferensi tidak dapat disimpan di browser ini.", false);
    }
  }

  function muatPreferensi() {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      if (!tersimpan) {
        return;
      }

      const preferensi = JSON.parse(tersimpan);
      if (preferensi === null || typeof preferensi !== "object" || Array.isArray(preferensi)) {
        throw new TypeError("Format preferensi tidak valid");
      }

      if (Array.from(paketSelect.options).some((opt) => opt.value === preferensi.paket)) {
        paketSelect.value = preferensi.paket;
      }
      pilihRadio(topikInputs, preferensi.topik);
      pilihRadio(waktuInputs, preferensi.waktu);

      setStatusPreferensi("Preferensi dimuat dari penyimpanan lokal.");
    } catch (error) {
      console.warn("Preferensi tidak bisa dibaca.", error);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (removeError) {
        console.warn("Preferensi rusak tidak bisa dihapus.", removeError);
      }
      setStatusPreferensi("Data preferensi rusak dan sudah dihapus.", false);
    }
  }

  function hapusPreferensi() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Preferensi tidak bisa dihapus.", error);
    }

    paketSelect.value = "";
    [...topikInputs, ...waktuInputs].forEach((input) => {
      input.checked = false;
    });
    resetError(paketSelect);
    topikError.textContent = "";
    topikGroup.classList.remove("is-invalid");
    topikInputs.forEach((input) => input.setAttribute("aria-invalid", "false"));

    setStatusPreferensi("Preferensi dihapus.");
  }

  fields.forEach((field) => {
    field.addEventListener("blur", () => {
      if (field.type !== "checkbox") {
        validasiField(field);
      }
    });
    ["input", "change"].forEach((namaEvent) => {
      field.addEventListener(namaEvent, () => {
        if (field.getAttribute("aria-invalid") === "true") {
          validasiField(field);
        }
      });
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (topikGroup.classList.contains("is-invalid")) {
        validasiTopik();
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const hasil = fields.map((field) => validasiField(field));
    const topikValid = validasiTopik();
    const jumlahError = hasil.filter((valid) => !valid).length + (topikValid ? 0 : 1);

    if (jumlahError > 0 || !form.checkValidity()) {
      preview.textContent = PREVIEW_AWAL;
      setFeedback(`Periksa kembali ${jumlahError} bagian yang ditandai.`, false);
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

    tampilkanPreview();
  });

  tombolSimpan?.addEventListener("click", simpanPreferensi);
  tombolHapus?.addEventListener("click", hapusPreferensi);

  muatPreferensi();
})();
