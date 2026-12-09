// 'use client';

// import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';
// import { useEffect, useState } from 'react';
// import type { ConfirmationResult } from 'firebase/auth';
// import toast from 'react-hot-toast';
// import { SiteHeader } from '@/components/site-header';
// import { Button } from '@/components/ui/button';
// import { apiClient } from '@/services/api-client';
// import { AuthService } from '@/services/auth/auth.service';
// import { firebaseAuth } from '@/services/auth/firebase';
// import { SessionService } from '@/services/session.service';

// export default function LoginPage() {
//   const [phone, setPhone] = useState('');
//   const [otp, setOtp] = useState('');
//   const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
//   const [busy, setBusy] = useState(false);
//   const [resendIn, setResendIn] = useState(0);
//   const router = useRouter();

// useEffect(() => {
//   if (SessionService.signedIn()) {
//     SessionService.current()
//       .then(({ profile }) =>
//         router.replace(profile ? '/search' : '/setup')
//       )
//       .catch(SessionService.signOut);
//   }
// }, [router]);

//   useEffect(() => {
//     if (resendIn <= 0) return;
//     const timer = window.setTimeout(() => setResendIn(value => value - 1), 1000);
//     return () => window.clearTimeout(timer);
//   }, [resendIn]);

//   const sendOtp = async () => {
//     const digits = phone.replace(/\D/g, '').slice(-10);
//     if (!/^[6-9]\d{9}$/.test(digits)) {
//       toast.error('Please enter a valid 10-digit Indian mobile number.');
//       return;
//     }
//     if (!firebaseAuth) {
//       toast.error('Firebase is not configured. Add the Firebase keys and restart the frontend.');
//       return;
//     }
//     try {
//       setBusy(true);
//       const result = await AuthService.sendOtp(`+91${digits}`, 'phone-recaptcha');
//       setConfirmation(result);
//       setPhone(digits);
//       setResendIn(30);
//       toast.success('OTP sent to your mobile number.');
//     } catch (error) {
//       AuthService.clearRecaptcha();
//       const message = error instanceof Error ? error.message : 'Could not send OTP. Please try again.';
//       toast.error(message.includes('too-many-requests') ? 'Too many attempts. Please try again later.' : message);
//     } finally {
//       setBusy(false);
//     }
//   };

//   const verifyOtp = async () => {
//     if (!confirmation || !/^\d{6}$/.test(otp)) {
//       toast.error('Please enter the 6-digit OTP.');
//       return;
//     }
//     try {
//       setBusy(true);
//       const credential = await AuthService.verifyOtp(confirmation, otp);
//       const idToken = await credential.user.getIdToken();
//       const { data } = await apiClient.post<{ token: string; profile: null | { id: string } }>('/auth/firebase-login', { idToken });
//       window.localStorage.setItem('smm_token', data.token);
//       AuthService.clearRecaptcha();
//       router.push(data.profile ? '/search' : '/setup');
//     } catch (error) {
//       const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
//       toast.error(code.includes('invalid-verification-code') ? 'Incorrect OTP. Please check and try again.' : 'OTP verification failed. Please try again.');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const changeNumber = () => {
//     setConfirmation(null);
//     setOtp('');
//     AuthService.clearRecaptcha();
//   };

//   return <>
//     <SiteHeader />
//     <main className="shell grid min-h-[calc(100vh-64px)] place-items-center py-10">
//       <section className="card w-full max-w-md p-6 sm:p-8">
//         <Link href="/" className="inline-flex items-center gap-1 text-sm font-bold text-green-700"><ArrowLeft size={16} />Home</Link>
//         <div className="mt-7 grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700"><Smartphone size={23} /></div>
//         <p className="eyebrow mt-5">Welcome</p>
//         <h1 className="mt-2 text-3xl font-extrabold text-green-950">Sign in to continue.</h1>
//         <p className="mt-2 text-sm leading-6 text-slate-600">Login securely with a one-time password sent to your mobile number. No email required.</p>
//         {!confirmation ? <>
//           <label className="label mt-6 block">Mobile number
//             <div className="field flex items-center gap-2"><span className="font-semibold text-slate-600">+91</span><input className="min-w-0 flex-1 bg-transparent outline-none" value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" autoComplete="tel-national" /></div>
//           </label>
//           <Button onClick={sendOtp} disabled={busy} className="mt-5 w-full">{busy ? 'Sending OTP…' : 'Send OTP'}</Button>
//         </> : <>
//           <label className="label mt-6 block">6-digit OTP sent to +91 {phone}
//             <input className="field mt-2 text-center text-xl tracking-[0.45em]" value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
//           </label>
//           <Button onClick={verifyOtp} disabled={busy || otp.length !== 6} className="mt-5 w-full">{busy ? 'Verifying…' : 'Verify & Continue'}</Button>
//           <div className="mt-4 flex items-center justify-between text-sm"><button type="button" onClick={changeNumber} className="font-semibold text-green-700">Change number</button><button type="button" onClick={sendOtp} disabled={busy || resendIn > 0} className="font-semibold text-green-700 disabled:text-slate-400">{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}</button></div>
//         </>}
//         <div id="phone-recaptcha" />
//         <p className="mt-6 flex gap-2 rounded-xl bg-green-50 p-3 text-xs leading-5 text-green-800"><ShieldCheck size={18} className="shrink-0" />Your mobile number is verified securely using Firebase Phone Authentication.</p>
//       </section>
//     </main>
//   </>;
// }


'use client';

import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/services/api-client';
import { SessionService } from '@/services/session.service';

type LoginResponse = {
  token: string;
  user: {
    id: string;
    phone: string;
    profileId: string | null;
  };
  profile: { id: string } | null;
};

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (!SessionService.signedIn()) return;

    SessionService.current()
      .then(({ profile }) => router.replace(profile ? '/search' : '/setup'))
      .catch(SessionService.signOut);
  }, [router]);

  useEffect(() => {
    if (resendIn <= 0) return;

    const timer = window.setTimeout(
      () => setResendIn(value => value - 1),
      1000
    );

    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const sendOtp = async () => {
    const digits = phone.replace(/\D/g, '').slice(-10);

    if (!/^[6-9]\d{9}$/.test(digits)) {
      toast.error('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    try {
      setBusy(true);

      await apiClient.post('/auth/send-otp', {
        mobile: digits
      });

      setPhone(digits);
      setOtp('');
      setOtpSent(true);
      setResendIn(30);

      toast.success('OTP sent to your mobile number.');
    } catch (error) {
      const message =
        (error as { response?: { data?: { error?: string } } })
          ?.response?.data?.error ||
        'Could not send OTP. Please try again.';

      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      toast.error('Please enter the 6-digit OTP.');
      return;
    }

    try {
      setBusy(true);

      const { data } = await apiClient.post<LoginResponse>(
        '/auth/verify-otp',
        {
          mobile: phone,
          otp
        }
      );

      window.localStorage.setItem('smm_token', data.token);

      toast.success('Mobile number verified successfully.');

      router.replace(data.profile ? '/search' : '/setup');
    } catch (error) {
      const message =
        (error as { response?: { data?: { error?: string } } })
          ?.response?.data?.error ||
        'OTP verification failed. Please try again.';

      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const changeNumber = () => {
    setOtpSent(false);
    setOtp('');
    setResendIn(0);
  };

  return (
    <>
      <SiteHeader />

      <main className="shell grid min-h-[calc(100vh-64px)] place-items-center py-10">
        <section className="card w-full max-w-md p-6 sm:p-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-bold text-green-700"
          >
            <ArrowLeft size={16} />
            Home
          </Link>

          <div className="mt-7 grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700">
            <Smartphone size={23} />
          </div>

          <p className="eyebrow mt-5">Welcome</p>

          <h1 className="mt-2 text-3xl font-extrabold text-green-950">
            Sign in to continue.
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Login securely with a one-time password sent to your mobile number.
            No email required.
          </p>

          {!otpSent ? (
            <>
              <label className="label mt-6 block">
                Mobile number

                <div className="field flex items-center gap-2">
                  <span className="font-semibold text-slate-600">+91</span>

                  <input
                    className="min-w-0 flex-1 bg-transparent outline-none"
                    value={phone}
                    onChange={event =>
                      setPhone(
                        event.target.value.replace(/\D/g, '').slice(0, 10)
                      )
                    }
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    autoComplete="tel-national"
                  />
                </div>
              </label>

              <Button
                onClick={sendOtp}
                disabled={busy}
                className="mt-5 w-full"
              >
                {busy ? 'Sending OTP…' : 'Send OTP'}
              </Button>
            </>
          ) : (
            <>
              <label className="label mt-6 block">
                6-digit OTP sent to +91 {phone}

                <input
                  className="field mt-2 text-center text-xl tracking-[0.45em]"
                  value={otp}
                  onChange={event =>
                    setOtp(
                      event.target.value.replace(/\D/g, '').slice(0, 6)
                    )
                  }
                  placeholder="••••••"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                />
              </label>

              <Button
                onClick={verifyOtp}
                disabled={busy || otp.length !== 6}
                className="mt-5 w-full"
              >
                {busy ? 'Verifying…' : 'Verify & Continue'}
              </Button>

              <div className="mt-4 flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={changeNumber}
                  className="font-semibold text-green-700"
                >
                  Change number
                </button>

                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={busy || resendIn > 0}
                  className="font-semibold text-green-700 disabled:text-slate-400"
                >
                  {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                </button>
              </div>
            </>
          )}

          <p className="mt-6 flex gap-2 rounded-xl bg-green-50 p-3 text-xs leading-5 text-green-800">
            <ShieldCheck size={18} className="shrink-0" />
            Your mobile number is verified securely using APITxT OTP
            verification.
          </p>
        </section>
      </main>
    </>
  );
}
