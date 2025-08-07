// src/components/LoginSignup.tsx
import React, { useState } from 'react';

import {
  getAuth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
} from 'firebase/auth';


import type { Auth as FirebaseAuthType } from 'firebase/auth'; 


interface LoginSignupProps {
  auth: FirebaseAuthType; 
}

const LoginSignup: React.FC<LoginSignupProps> = ({ auth }) => {
  // E-posta ve şifre için state değişkenleri.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Hata mesajlarını göstermek için state.
  const [error, setError] = useState<string | null>(null);
  // Kayıt modunda mı (true) yoksa giriş modunda mı (false) olduğunu belirten state.
  const [isRegistering, setIsRegistering] = useState(false); 

  // E-posta/şifre ile giriş veya kayıt işlemini yöneten fonksiyon.
  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault(); // Formun varsayılan gönderim davranışını engelle.
    setError(null); // Önceki hataları temizle.

    try {
      if (isRegistering) {
        // Kayıt modundaysa yeni hesap oluştur.
        await createUserWithEmailAndPassword(auth, email, password);
        console.log('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
        // Kayıt başarılı olduğunda otomatik olarak giriş moduna geçebiliriz.
        setIsRegistering(false); 
        setEmail(''); // Formu temizle
        setPassword(''); // Formu temizle
        setError('Kayıt başarılı! Şimdi giriş yapabilirsiniz.'); // Kullanıcıya bilgi ver
      } else {
        // Giriş modundaysa mevcut hesapla giriş yap.
        await signInWithEmailAndPassword(auth, email, password);
        console.log('Giriş başarılı!');
      }
    } catch (err: any) {
      console.error('Kimlik doğrulama hatası:', err);
      // Firebase hata kodlarına göre daha kullanıcı dostu mesajlar gösterebiliriz.
      let errorMessage = 'Bir hata oluştu. Lütfen tekrar deneyin.';
      switch (err.code) {
        case 'auth/invalid-email':
          errorMessage = 'Geçersiz e-posta adresi.';
          break;
        case 'auth/user-not-found':
          errorMessage = 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.';
          break;
        case 'auth/wrong-password': // Burası! Eğer bu hata gelirse "Yanlış şifre." gösterilecek.
          errorMessage = 'Yanlış şifre.';
          break;
        case 'auth/email-already-in-use':
          errorMessage = 'Bu e-posta adresi zaten kullanımda.';
          break;
        case 'auth/weak-password':
          errorMessage = 'Şifre en az 6 karakter olmalıdır.';
          break;
        case 'auth/network-request-failed': // Ağ hatası için de özel mesaj ekleyebiliriz.
          errorMessage = 'Ağ bağlantısı sorunu. Lütfen internet bağlantınızı kontrol edin.';
          break;
        default:
          errorMessage = err.message; // Bilinmeyen hatalar için Firebase mesajını göster.
      }
      setError(errorMessage);
    }
  };

  // Anonim olarak giriş yapma fonksiyonu.
  const handleAnonymousSignIn = async () => {
    setError(null); // Önceki hataları temizle.
    try {
      await signInAnonymously(auth);
      console.log('Anonim giriş başarılı!');
    } catch (err: any) {
      console.error('Anonim giriş hatası:', err);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md border border-gray-200">
        <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">
          {isRegistering ? 'Yeni Hesap Oluştur' : 'Giriş Yap'}
        </h2>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative mb-4" role="alert">
            <strong className="font-semibold">Hata!</strong>
            <span className="block sm:inline ml-2"> {error}</span>
          </div>
        )}
        <form onSubmit={handleAuthAction}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 text-sm font-semibold mb-2">
              E-posta:
            </label>
            <input
              type="email"
              id="email"
              className="shadow-sm appearance-none border border-gray-300 rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-150 ease-in-out"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="eposta@ornek.com"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-gray-700 text-sm font-semibold mb-2">
              Şifre:
            </label>
            <input
              type="password"
              id="password"
              className="shadow-sm appearance-none border border-gray-300 rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-150 ease-in-out"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Şifreniz (min. 6 karakter)"
            />
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-3">
            <button
              type="submit"
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
            >
              {isRegistering ? 'Kaydol' : 'Giriş Yap'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError(null); // Mod değiştiğinde hatayı temizle
                setEmail(''); // Mod değiştiğinde formu temizle
                setPassword(''); // Mod değiştiğinde formu temizle
              }}
              className="w-full sm:w-auto inline-block align-baseline font-semibold text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              {isRegistering ? 'Zaten hesabınız var mı? Giriş Yapın' : 'Hesabınız yok mu? Kaydolun'}
            </button>
          </div>
        </form>
        <div className="text-center mt-6 border-t border-gray-200 pt-6">
          <p className="text-gray-600 text-sm mb-4">Veya hızlıca devam edin:</p>
          <button
            onClick={handleAnonymousSignIn}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
          >
            Anonim Olarak Devam Et
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;
