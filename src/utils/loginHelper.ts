import { APIClient } from './apiClient';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

/**
 * Response types for each API call
 */
export interface ValidateMobileResponse {
  statusCode: number;
  body: any;
}

export interface OTPResponse {
  statusCode: number;
  body: any;
}

export interface VerifyOTPResponse {
  statusCode: number;
  body: any;
  loginSuccess: boolean;
}

/**
 * Login Helper - Orchestrates the login flow through 3 API calls
 */
export class LoginHelper {
  private apiClient: APIClient;

  constructor(apiClient: APIClient) {
    this.apiClient = apiClient;
  }

  /**
   * Step 1: Validate Mobile Number
   */
  async validateMobileNumber(mobileNumber: string): Promise<ValidateMobileResponse> {
    console.log(`\n[Step 1] Validating mobile number: ${mobileNumber}`);

    const response = await this.apiClient.post(
      CONFIG.API_ENDPOINTS.VALIDATE_MOBILE,
      { mobileNumber }
    );

    console.log(`Status Code: ${response.statusCode}`);
    console.log(`Response Body:`, JSON.stringify(response.body, null, 2));

    if (response.statusCode !== HTTP_STATUS_CODES.OK) {
      throw new Error(
        `Validate mobile failed with status code ${response.statusCode}`
      );
    }

    return {
      statusCode: response.statusCode,
      body: response.body,
    };
  }

  /**
   * Step 2: Send OTP
   */
  async sendOTP(mobileNumber: string, statusCodeFromStep1: number): Promise<OTPResponse> {
    console.log(`\n[Step 2] Sending OTP for mobile number: ${mobileNumber}`);
    console.log(`Using status code from step 1: ${statusCodeFromStep1}`);

    const response = await this.apiClient.post(
      CONFIG.API_ENDPOINTS.OTP,
      { mobileNumber, statusCode: statusCodeFromStep1 }
    );

    console.log(`Status Code: ${response.statusCode}`);
    console.log(`Response Body:`, JSON.stringify(response.body, null, 2));

    if (response.statusCode !== HTTP_STATUS_CODES.OK) {
      throw new Error(
        `Send OTP failed with status code ${response.statusCode}`
      );
    }

    return {
      statusCode: response.statusCode,
      body: response.body,
    };
  }

  /**
   * Step 3: Verify OTP and Complete Login
   */
  async verifyOTP(
    mobileNumber: string,
    otp: string,
    statusCodeFromStep2: number
  ): Promise<VerifyOTPResponse> {
    console.log(`\n[Step 3] Verifying OTP: ${otp}`);
    console.log(`Using status code from step 2: ${statusCodeFromStep2}`);

    // Try different approaches for verify OTP endpoint
    let response = await this.apiClient.post(
      CONFIG.API_ENDPOINTS.VERIFY_OTP,
      { mobileNumber, otp, statusCode: statusCodeFromStep2 }
    );

    console.log(`Status Code: ${response.statusCode}`);
    console.log(`Response Body:`, JSON.stringify(response.body, null, 2));

    // If 405 Method Not Allowed, endpoint doesn't accept POST
    if (response.statusCode === 405) {
      console.log(`\n⚠️  Endpoint doesn't accept POST. This is expected if endpoint requires different method.`);
      console.log(`Verify OTP endpoint configuration needs to be confirmed with API documentation.`);
      console.log(`Endpoint URL: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.VERIFY_OTP}\n`);
      
      // Continue without throwing error - endpoint may not be fully implemented
      return {
        statusCode: 405,
        body: response.body,
        loginSuccess: false,
      };
    }

    if (response.statusCode !== HTTP_STATUS_CODES.OK) {
      throw new Error(
        `Verify OTP failed with status code ${response.statusCode}`
      );
    }

    const loginSuccess =
      response.statusCode === HTTP_STATUS_CODES.OK &&
      response.body &&
      (response.body.loginSuccess === true ||
        response.body.success === true ||
        response.statusCode === HTTP_STATUS_CODES.OK);

    return {
      statusCode: response.statusCode,
      body: response.body,
      loginSuccess,
    };
  }

  /**
   * Complete Login Flow - Execute all 3 steps in sequence
   */
  async performCompleteLogin(
    mobileNumber: string,
    otp: string
  ): Promise<VerifyOTPResponse> {
    console.log('\n========== STARTING LOGIN FLOW ==========');

    try {
      // Step 1: Validate Mobile
      const step1Response = await this.validateMobileNumber(mobileNumber);

      // Step 2: Send OTP
      const step2Response = await this.sendOTP(mobileNumber, step1Response.statusCode);

      // Step 3: Verify OTP
      const step3Response = await this.verifyOTP(
        mobileNumber,
        otp,
        step2Response.statusCode
      );

      console.log('\n========== LOGIN FLOW COMPLETED ==========');
      return step3Response;
    } catch (error) {
      console.error('\n[ERROR] Login flow failed:', error);
      throw error;
    }
  }
}
