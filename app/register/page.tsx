"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import api from "@/lib/axios";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import Swal from "sweetalert2";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    setError("");
    try {
      const tokenToUse = credentialResponse.access_token || credentialResponse.credential;
      const res = await api.post("/auth/google", { token: tokenToUse, action: "register" });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      const isNewOrIncomplete = !res.data.user?.nim;
      await Swal.fire({
        icon: "success",
        title: "Pendaftaran Berhasil!",
        text: isNewOrIncomplete
          ? "Selamat datang! Silakan lengkapi profil mahasiswa Anda terlebih dahulu sebelum mendaftar event."
          : "Selamat datang di CampusEvent!",
        timer: 2000,
        showConfirmButton: false,
      });

      if (isNewOrIncomplete) {
        router.push("/mahasiswa/profil");
      } else if (redirectUrl && redirectUrl.startsWith("/")) {
        router.push(redirectUrl);
      } else {
        router.push("/mahasiswa/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal mendaftar via Google");
    } finally {
      setLoading(false);
    }
  };

  const login = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => setError("Pendaftaran Google dibatalkan atau gagal."),
  });

  return (
    <div className="min-h-screen bg-gray-50 font-sans relative flex flex-col justify-center items-center py-12 px-4">
      {/* Background Accent */}
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-indigo-900 rounded-b-[3rem] shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-800 rounded-full opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-blue-500 rounded-full opacity-20 blur-2xl"></div>
      </div>

      <div className="w-full max-w-md p-8 sm:p-10 bg-white rounded-3xl border border-gray-100 shadow-2xl relative z-10 mt-8">
        <div className="text-center mb-8">
          <img
            src="/logo-bem.png"
            alt="Logo BEM El Rahma"
            className="w-20 h-20 object-contain mx-auto mb-4 drop-shadow-md"
          />
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
            Daftar Akun Mahasiswa
          </h1>
          <p className="text-gray-500 text-sm font-medium leading-relaxed">
            Tidak perlu mengisi form panjang. Cukup daftar langsung menggunakan akun Google Anda.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4 items-center w-full">
          <button
            type="button"
            disabled={loading}
            onClick={() => login()}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-800 py-3.5 px-5 rounded-xl font-bold shadow-sm hover:bg-gray-50 hover:border-indigo-300 hover:shadow-md transition-all duration-200 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google Logo"
                  className="w-5 h-5"
                />
                <span>Daftar dengan Google</span>
              </>
            )}
          </button>

          <div className="w-full bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-indigo-800 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              Setelah berhasil masuk, silakan lengkapi data profil (NIM, Prodi, Jenis Kelamin, dan No. HP) agar dapat mendaftar event kampus.
            </span>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 font-medium space-y-2">
          <p>
            Sudah punya akun?{" "}
            <Link href="/login" className="text-indigo-600 font-bold hover:text-indigo-500 transition-colors">
              Masuk di sini
            </Link>
          </p>
          <p>
            <Link href="/" className="text-gray-400 hover:text-gray-600 text-xs transition-colors">
              &larr; Kembali ke Beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "dummy_client_id_for_now"}>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>}>
        <RegisterContent />
      </Suspense>
    </GoogleOAuthProvider>
  );
}
