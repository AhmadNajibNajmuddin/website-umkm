"use strict";

(() => {
  const STORAGE_KEY = "kopi-nusa-newsletter";

  const form = document.querySelector("#newsletter-form");
  const input = document.querySelector("#newsletter-email");
  const error = document.querySelector("#newsletter-email-error");
  const status = document.querySelector("#newsletter-status");
  const tombolHapus = document.querySelector("#newsletter-hapus");

  if (!form || !input || !error || !status) {
    return;
  }

  function setStatus(teks, sukses = true) {
    status.textContent = teks;
    status.classList.toggle("success", sukses);
  }

  function tampilkanError(pesan) {
    input.setCustomValidity(pesan);
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
    error.textContent = pesan;
  }

  function validasiEmail() {
    input.setCustomValidity("");

    let pesan = "";
    if (input.value.trim() === "") {
      pesan = "Email newsletter wajib diisi.";
    } else if (input.validity.typeMismatch) {
      pesan = "Format email belum benar, contoh: nama@email.com.";
    }

    tampilkanError(pesan);
    return pesan === "";
  }

  function simpanLangganan() {
    const data = {
      email: input.value.trim(),
      subscribedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStatus(`Terima kasih! ${data.email} tercatat untuk newsletter.`);
    } catch (err) {
      console.warn("Langganan tidak bisa disimpan.", err);
      setStatus("Langganan tidak dapat disimpan di browser ini.", false);
    }
  }

  function muatLangganan() {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      if (!tersimpan) {
        return;
      }

      const data = JSON.parse(tersimpan);
      if (!data || typeof data.email !== "string") {
        throw new TypeError("Format langganan tidak valid");
      }

      input.value = data.email;
      setStatus(`Email newsletter tersimpan: ${data.email}`);
    } catch (err) {
      console.warn("Data newsletter tidak bisa dibaca.", err);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (removeError) {
        console.warn("Data newsletter rusak tidak bisa dihapus.", removeError);
      }
      setStatus("Data newsletter rusak dan sudah dihapus.", false);
    }
  }

  function hapusLangganan() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("Data newsletter tidak bisa dihapus.", err);
    }
    input.value = "";
    tampilkanError("");
    setStatus("Langganan newsletter dihapus.");
  }

  input.addEventListener("blur", () => {
    if (input.value !== "") {
      validasiEmail();
    }
  });

  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      validasiEmail();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiEmail()) {
      setStatus("Periksa kembali email newsletter.", false);
      input.focus();
      return;
    }
    simpanLangganan();
  });

  tombolHapus?.addEventListener("click", hapusLangganan);

  muatLangganan();
})();