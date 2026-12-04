
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';

import { firebaseAuth } from './firebase';

export class AuthService {
  private static verifier: RecaptchaVerifier | null = null;
  private static elementId: string | null = null;
  private static pendingRequest: Promise<ConfirmationResult> | null = null;

  static async sendOtp(
    phone: string,
    elementId: string
  ): Promise<ConfirmationResult> {
    if (!firebaseAuth) {
      throw new Error(
        'Firebase is not configured. Check your frontend/.env.local file.'
      );
    }

    // Prevent duplicate OTP requests.
    if (this.pendingRequest) {
      return this.pendingRequest;
    }

    // Reuse the existing verifier instead of rendering another one.
    if (!this.verifier || this.elementId !== elementId) {
      this.clearRecaptcha();

      const container = document.getElementById(elementId);

      if (!container) {
        throw new Error('reCAPTCHA container was not found.');
      }

      this.verifier = new RecaptchaVerifier(
        firebaseAuth,
        elementId,
        {
          size: 'invisible',
          callback: () => {},
          'expired-callback': () => {
            this.clearRecaptcha();
          },
        }
      );

      this.elementId = elementId;
    }

    const request = signInWithPhoneNumber(
      firebaseAuth,
      phone,
      this.verifier
    );

    this.pendingRequest = request;

    try {
      return await request;
    } catch (error) {
      this.clearRecaptcha();
      throw error;
    } finally {
      this.pendingRequest = null;
    }
  }

  static clearRecaptcha() {
    if (this.verifier) {
      this.verifier.clear();
    }

    const elementId = this.elementId;

    this.verifier = null;
    this.elementId = null;
    this.pendingRequest = null;

    if (elementId && typeof document !== 'undefined') {
      document.getElementById(elementId)?.replaceChildren();
    }
  }

  static verifyOtp(
    confirmation: ConfirmationResult,
    code: string
  ) {
    return confirmation.confirm(code);
  }
}
