"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import api, { getBackendBaseUrl } from "@/lib/axios";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Ticket,
  Mail,
  User,
  Phone,
  CheckCircle,
  Loader2,
  Globe,
  AlertCircle,
} from "lucide-react";
import Swal from "sweetalert2";

function DaftarUmumContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const eventId = params.id as string;

  const returnStatus = searchParams.get("status");
  const returnKode = searchParams.get("kode");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    nama_peserta: "",
    email_peserta: "",
    telepon_peserta: "",
    jenis_kelamin: "",
  });
  const [jawabanCustom, setJawabanCustom] = useState<Record<string, string>>({});
  const [successTicket, setSuccessTicket] = useState<any>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${eventId}/public`);
        setData(res.data);
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || "Event publik tidak ditemukan atau belum dibuka.");
      } finally {
        setLoading(false);
      }
    };
    if (eventId) fetchEvent();
  }, [eventId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama_peserta.trim() || !form.email_peserta.trim() || !form.telepon_peserta.trim() || !form.jenis_kelamin) {
      Swal.fire("Data Belum Lengkap", "Mohon lengkapi semua data biodata utama.", "warning");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/events/${eventId}/daftar-umum`, {
        ...form,
        jawaban_custom: jawabanCustom,
      });

      if (res.data.payment_url) {
        window.location.href = res.data.payment_url;
        return;
      }

      setSuccessTicket({
        ...res.data.ticket,
        email_sent: res.data.email_sent,
        message: res.data.message,
      });

      Swal.fire({
        icon: "success",
        title: "Pendaftaran Berhasil!",
        text: res.data.message,
        confirmButtonColor: "#163a4c",
      });
    } catch (err: any) {
      Swal.fire("Gagal Mendaftar", err.response?.data?.message || "Terjadi kesalahan saat mendaftar.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#163a4c]" />
      </div>
    );
  }

  if (errorMsg || !data?.event) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 max-w-md w-full">
          <AlertCircle className="w-14 h-14 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-extrabold text-slate-900 mb-2">Event Tidak Tersedia</h1>
          <p className="text-slate-500 text-sm mb-6">{errorMsg}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#163a4c] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#102a38] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const event = data.event;
  const isFree = event.tipe_event === "gratis" || Number(event.harga) <= 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-[#163a4c] via-[#102a38] to-slate-900 text-white pt-8 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#ffce31]/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-[#ffce31] bg-white/10 px-4 py-2 rounded-full backdrop-blur-md transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#ffce31] text-[#163a4c] px-3.5 py-1.5 rounded-full">
              <Globe className="w-3.5 h-3.5" /> Pendaftaran Umum (Non-Mahasiswa)
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-3">{event.judul}</h1>
          <p className="text-slate-300 text-sm md:text-base max-w-2xl">
            Isi biodata Anda di bawah ini untuk mendaftar. E-Ticket beserta QR Code check-in akan dikirimkan langsung ke email Anda.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-14 relative z-20">
        {/* Status Kembali dari Pembayaran Duitku */}
        {returnStatus === "paid" && returnKode && !successTicket && (
          <div className="bg-white rounded-3xl shadow-xl border border-emerald-100 p-8 mb-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Pembayaran Sedang Diproses / Selesai</h2>
            <p className="text-slate-600 text-sm max-w-lg mx-auto mb-5">
              Terima kasih telah mendaftar di <strong>{event.judul}</strong>. Begitu pembayaran terkonfirmasi, E-Ticket resmi akan otomatis dikirimkan ke alamat email yang Anda daftarkan.
            </p>
            <div className="inline-block bg-slate-50 border border-dashed border-slate-300 rounded-2xl px-6 py-4 mb-6">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">Kode Pesanan / Tiket</p>
              <p className="text-2xl font-black text-[#163a4c] tracking-widest mt-1">{returnKode}</p>
            </div>
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[#163a4c] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#102a38] transition-colors"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        )}

        {/* Tampilan Sukses Registrasi Gratis */}
        {successTicket ? (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10 max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2">Pendaftaran Berhasil!</h2>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              {successTicket.email_sent ? (
                <>
                  E-Ticket beserta QR Code telah dikirim ke email{" "}
                  <strong className="text-slate-900">{successTicket.email_peserta}</strong>. Silakan cek kotak masuk atau folder spam Anda.
                </>
              ) : (
                <>
                  Pendaftaran Anda telah tercatat. Simpan kode tiket di bawah ini untuk ditunjukkan saat check-in di lokasi acara.
                </>
              )}
            </p>

            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 mb-6 text-left space-y-3">
              <div className="text-center pb-4 border-b border-slate-200">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Kode E-Ticket Anda</p>
                <p className="text-2xl md:text-3xl font-black text-[#163a4c] tracking-widest mt-1">
                  {successTicket.kode_unik}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2">
                <div>
                  <span className="text-xs text-slate-400 block">Nama Peserta</span>
                  <span className="font-bold text-slate-800">{successTicket.nama_peserta}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Email</span>
                  <span className="font-bold text-slate-800">{successTicket.email_peserta}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Event</span>
                  <span className="font-bold text-slate-800">{successTicket.event_judul}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Lokasi</span>
                  <span className="font-bold text-slate-800">{successTicket.lokasi}</span>
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 bg-[#163a4c] hover:bg-[#102a38] text-white font-bold px-8 py-3.5 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Form Biodata */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-6 md:p-8">
                <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
                  <div className="w-11 h-11 rounded-2xl bg-[#163a4c]/10 text-[#163a4c] flex items-center justify-center">
                    <Ticket className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Formulir Biodata Peserta Umum</h2>
                    <p className="text-xs text-slate-500">Pastikan alamat email aktif untuk pengiriman E-Ticket.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={form.nama_peserta}
                        onChange={(e) => setForm({ ...form, nama_peserta: e.target.value })}
                        placeholder="Masukkan nama lengkap Anda"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] focus:ring-2 focus:ring-[#163a4c]/15 outline-none text-sm text-black"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        Email Aktif <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="email"
                          required
                          value={form.email_peserta}
                          onChange={(e) => setForm({ ...form, email_peserta: e.target.value })}
                          placeholder="nama@email.com"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] focus:ring-2 focus:ring-[#163a4c]/15 outline-none text-sm text-black"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">E-Ticket akan dikirimkan ke email ini.</p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        No. WhatsApp / HP <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="tel"
                          required
                          value={form.telepon_peserta}
                          onChange={(e) => setForm({ ...form, telepon_peserta: e.target.value })}
                          placeholder="081234567890"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] focus:ring-2 focus:ring-[#163a4c]/15 outline-none text-sm text-black"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Jenis Kelamin <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {["Laki-laki", "Perempuan"].map((jk) => (
                        <label key={jk} className="cursor-pointer">
                          <input
                            type="radio"
                            name="jenis_kelamin"
                            value={jk}
                            checked={form.jenis_kelamin === jk}
                            onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}
                            className="peer sr-only"
                            required
                          />
                          <div className="text-center py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 peer-checked:bg-[#163a4c] peer-checked:text-white peer-checked:border-[#163a4c] transition-colors bg-white">
                            {jk}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Custom Form Fields dari Event */}
                  {data.form_fields?.length > 0 && (
                    <div className="pt-5 border-t border-slate-100 space-y-4">
                      <h3 className="text-sm font-bold text-slate-800">Informasi Tambahan</h3>
                      {data.form_fields.map((f: any) => (
                        <div key={f.id}>
                          <label className="block text-xs font-bold text-slate-600 mb-1.5">
                            {f.label} {f.is_required ? <span className="text-red-500">*</span> : null}
                          </label>
                          {f.field_type === "select" ? (
                            <select
                              required={!!f.is_required}
                              value={jawabanCustom[f.id] || ""}
                              onChange={(e) => setJawabanCustom({ ...jawabanCustom, [f.id]: e.target.value })}
                              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] outline-none text-sm text-black"
                            >
                              <option value="">- Pilih -</option>
                              {f.options?.split(",").map((opt: string) => (
                                <option key={opt.trim()} value={opt.trim()}>
                                  {opt.trim()}
                                </option>
                              ))}
                            </select>
                          ) : f.field_type === "textarea" ? (
                            <textarea
                              required={!!f.is_required}
                              rows={3}
                              placeholder={f.placeholder || ""}
                              value={jawabanCustom[f.id] || ""}
                              onChange={(e) => setJawabanCustom({ ...jawabanCustom, [f.id]: e.target.value })}
                              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] outline-none text-sm text-black"
                            />
                          ) : (
                            <input
                              type={f.field_type === "email" ? "email" : f.field_type === "tel" ? "tel" : "text"}
                              required={!!f.is_required}
                              placeholder={f.placeholder || ""}
                              value={jawabanCustom[f.id] || ""}
                              onChange={(e) => setJawabanCustom({ ...jawabanCustom, [f.id]: e.target.value })}
                              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#163a4c] outline-none text-sm text-black"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#ffce31] hover:bg-[#e6ba29] text-[#163a4c] font-extrabold py-4 px-6 rounded-xl shadow-lg shadow-[#ffce31]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Memproses Pendaftaran...</span>
                        </>
                      ) : (
                        <>
                          <Ticket className="w-5 h-5" />
                          <span>{isFree ? "Daftar & Kirim Tiket ke Email" : `Lanjut Bayar (Rp ${Number(event.harga).toLocaleString("id-ID")})`}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right: Ringkasan Event */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden sticky top-6">
                <div className="h-44 bg-slate-200 relative">
                  {event.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`${getBackendBaseUrl()}/uploads/${event.poster}`}
                      alt={event.judul}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#163a4c] to-[#102a38] flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-white/30" />
                    </div>
                  )}
                  <span
                    className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold text-white shadow ${
                      isFree ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  >
                    {isFree ? "Gratis" : `Rp ${Number(event.harga).toLocaleString("id-ID")}`}
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                      {event.ukm_penyelenggara || event.nama_penyelenggara || "BEM El Rahma"}
                    </p>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug">{event.judul}</h3>
                  </div>

                  <div className="space-y-2.5 text-sm text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#163a4c] shrink-0 mt-0.5" />
                      <span>
                        {new Date(event.tanggal_waktu).toLocaleDateString("id-ID", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                        {" • "}
                        {new Date(event.tanggal_waktu).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#163a4c] shrink-0 mt-0.5" />
                      <span>{event.lokasi}</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-500 leading-relaxed border border-slate-100">
                    <strong className="text-slate-700 block mb-1">Apakah Anda Mahasiswa?</strong>
                    Jika Anda mahasiswa, silakan{" "}
                    <Link
                      href={`/register?redirect=/mahasiswa/katalog/${event.id}`}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      daftar menggunakan Google
                    </Link>{" "}
                    agar tiket & e-sertifikat tersimpan di akun mahasiswa Anda.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DaftarUmumPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#163a4c]" />
        </div>
      }
    >
      <DaftarUmumContent />
    </Suspense>
  );
}
