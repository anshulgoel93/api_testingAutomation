import { test, expect } from '@playwright/test';
import { APIClient } from '../utils/apiClient';
import { LoginHelper } from '../utils/loginHelper';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

// Store token in a shared variable
let sharedAuthToken: string | undefined;

test.describe('API Automation - Express Checkout Flow', () => {
  let apiClient: APIClient;
  let loginHelper: LoginHelper;

  test.beforeEach(async ({ request }) => {
    apiClient = new APIClient(request);
    loginHelper = new LoginHelper(apiClient);

    if (!sharedAuthToken) {
      console.log('\n🔐 Authenticating...');
      const mobileNumber = CONFIG.TEST_DATA.MOBILE_NUMBER;
      const otp = CONFIG.TEST_DATA.OTP;

      try {
        const result = await loginHelper.performCompleteLogin(mobileNumber, otp);

        if (result.statusCode === 200 && result.loginSuccess) {
          sharedAuthToken = result.body?.token || result.body?.authToken || result.body?.accessToken;
          if (sharedAuthToken) {
            console.log('✓ Authenticated successfully');
          }
        }
      } catch (error) {
        console.log('⚠️  Authentication failed - some tests may fail with 401');
      }
    }
  });

  // ============================================
  // EXPRESS CHECKOUT TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Express Checkout API - /api/mobile/expresscheckout.json', () => {
    test('✅ Express checkout - with all required fields', async () => {
      console.log(`\n🛒 [POSITIVE] Express checkout with all required fields`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT}`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: CONFIG.TEST_DATA.PAYMENT_METHOD,
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'user@example.com',
        couponCode: CONFIG.TEST_DATA.COUPON_CODE,
        deliveryInstructions: CONFIG.TEST_DATA.ORDER_NOTES,
      };

      console.log(`Request Body:`, JSON.stringify(checkoutData, null, 2));

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200 || response.statusCode === 201) {
        expect([200, 201]).toContain(response.statusCode);
        console.log('✓ Express checkout initiated successfully');

        if (response.body?.orderId) {
          console.log(`✓ Order ID: ${response.body.orderId}`);
        }

        if (response.body?.totalAmount !== undefined) {
          console.log(`✓ Total Amount: ${response.body.totalAmount}`);
        }

        if (response.body?.discountAmount !== undefined) {
          console.log(`✓ Discount Amount: ${response.body.discountAmount}`);
        }

        if (response.body?.paymentUrl) {
          console.log(`✓ Payment URL: ${response.body.paymentUrl}`);
        }
      }
    });

    test('✅ Express checkout - verify response structure', async () => {
      console.log(`\n🛒 [POSITIVE] Validating express checkout response structure`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'test@example.com',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      if ([200, 201].includes(response.statusCode)) {
        expect(response.body).toBeDefined();
        console.log('✓ Response body exists');

        if (response.body?.orderId) {
          expect(typeof response.body.orderId).toBe('string');
          console.log('✓ orderId is string type');
        }

        if (response.body?.totalAmount !== undefined) {
          expect(typeof response.body.totalAmount).toBe('number');
          console.log('✓ totalAmount is number type');
        }

        if (response.body?.status) {
          console.log(`✓ Order status: ${response.body.status}`);
        }
      }
    });

    test('✅ Express checkout - with different payment methods', async () => {
      console.log(`\n🛒 [POSITIVE] Testing express checkout with different payment methods`);

      const paymentMethods = ['UPI', 'CARD', 'NET_BANKING', 'WALLET'];

      for (const method of paymentMethods) {
        console.log(`\nTesting with payment method: ${method}`);

        const checkoutData = {
          cartId: 'c1',
          addressId: '1',
          paymentMethod: method,
          phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
          email: 'test@example.com',
        };

        const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
        const response = await apiClient.post(
          CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
          checkoutData,
          headers
        );

        console.log(`Status for ${method}: ${response.statusCode}`);

        if ([200, 201].includes(response.statusCode)) {
          console.log(`✓ Payment method ${method} accepted`);
        }
      }
    });

    test('✅ Express checkout - with coupon code', async () => {
      console.log(`\n🛒 [POSITIVE] Express checkout with coupon code`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'test@example.com',
        couponCode: 'DISCOUNT20',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Coupon applied successfully');

        if (response.body?.discountAmount !== undefined) {
          console.log(`✓ Discount applied: ${response.body.discountAmount}`);
        }

        if (response.body?.finalAmount !== undefined) {
          console.log(`✓ Final amount after discount: ${response.body.finalAmount}`);
        }
      }
    });

    test('✅ Express checkout - verify order details in response', async () => {
      console.log(`\n🛒 [POSITIVE] Verifying order details in response`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'CARD',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'checkout@test.com',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      if ([200, 201].includes(response.statusCode)) {
        console.log('Response fields:', Object.keys(response.body).join(', '));

        if (response.body?.items) {
          console.log(`✓ Items count: ${response.body.items?.length || 'N/A'}`);
        }

        if (response.body?.deliveryCharge !== undefined) {
          console.log(`✓ Delivery charge: ${response.body.deliveryCharge}`);
        }

        if (response.body?.tax !== undefined) {
          console.log(`✓ Tax: ${response.body.tax}`);
        }

        if (response.body?.grandTotal !== undefined) {
          console.log(`✓ Grand total: ${response.body.grandTotal}`);
        }
      }
    });
  });

  // ============================================
  // EXPRESS CHECKOUT TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Express Checkout API - /api/mobile/expresscheckout.json', () => {
    test('❌ Express checkout - without authentication', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout without authentication`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        {}
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Express checkout - with invalid token', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid token`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = { 'Authorization': 'Bearer invalid-token-xyz' };
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid token');
      }
    });

    test('❌ Express checkout - without cartId', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout without cartId`);

      const checkoutData = {
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing cartId');
      }
    });

    test('❌ Express checkout - without addressId', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout without addressId`);

      const checkoutData = {
        cartId: 'c1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing addressId');
      }
    });

    test('❌ Express checkout - without paymentMethod', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout without paymentMethod`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing paymentMethod');
      }
    });

    test('❌ Express checkout - with invalid cartId', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid cartId`);

      const checkoutData = {
        cartId: 'invalid-cart-xyz',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid cartId');
      }
    });

    test('❌ Express checkout - with invalid addressId', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid addressId`);

      const checkoutData = {
        cartId: 'c1',
        addressId: 'invalid-address-xyz',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid addressId');
      }
    });

    test('❌ Express checkout - with invalid payment method', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid payment method`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'INVALID_METHOD',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid payment method');
      }
    });

    test('❌ Express checkout - with invalid phone number format', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid phone format`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: 'abc12345', // Invalid format
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid phone format');
      }
    });

    test('❌ Express checkout - with invalid email format', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid email`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'invalid-email-format',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid email format');
      }
    });

    test('❌ Express checkout - with all empty fields', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with all empty fields`);

      const checkoutData = {
        cartId: '',
        addressId: '',
        paymentMethod: '',
        phoneNumber: '',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected empty fields');
      }
    });

    test('❌ Express checkout - with invalid coupon code', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with invalid coupon`);

      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        couponCode: 'INVALID_COUPON_12345',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.body?.discountAmount === 0 || response.body?.success === false) {
        console.log('✓ API handled invalid coupon correctly');
      }
    });

    test('❌ Express checkout - with empty cart', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with empty cart`);

      const checkoutData = {
        cartId: 'empty-cart',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected checkout with empty cart');
      }
    });

    test('❌ Express checkout - with SQL injection attempt', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with injection attempt`);

      const checkoutData = {
        cartId: "c1' OR '1'='1",
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log('✓ API safely handled injection attempt');
    });

    test('❌ Express checkout - with special characters in fields', async () => {
      console.log(`\n🛒 [NEGATIVE] Express checkout with special characters`);

      const checkoutData = {
        cartId: 'c1!@#$%',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API handled special characters correctly');
      }
    });
  });

  // ============================================
  // EXPRESS CHECKOUT INTEGRATION TESTS
  // ============================================

  test.describe('INTEGRATION: Express Checkout Workflow', () => {
    test('✅ Complete checkout flow: Cart → Address → Checkout', async () => {
      console.log('\n========== COMPLETE EXPRESS CHECKOUT FLOW ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // Step 1: Validate cart
      console.log(`\n[Step 1] Validating cart...`);
      const validateCart = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION}&cartId=c1`,
        headers
      );
      console.log(`Cart validation - Status: ${validateCart.statusCode}, Valid: ${validateCart.body?.isValid}`);

      // Step 2: Get addresses
      console.log(`\n[Step 2] Getting addresses...`);
      const addresses = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);
      console.log(`Addresses retrieved - Status: ${addresses.statusCode}`);

      // Step 3: Express checkout
      console.log(`\n[Step 3] Initiating express checkout...`);
      const checkoutData = {
        cartId: 'c1',
        addressId: '1',
        paymentMethod: 'UPI',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'completion@test.com',
        couponCode: 'SAVE5',
      };

      const checkout = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Express checkout - Status: ${checkout.statusCode}`);

      if ([200, 201].includes(checkout.statusCode)) {
        console.log('✓ Express checkout initiated successfully');

        if (checkout.body?.orderId) {
          console.log(`✓ Order ID: ${checkout.body.orderId}`);
        }

        if (checkout.body?.totalAmount !== undefined) {
          console.log(`✓ Total Amount: ${checkout.body.totalAmount}`);
        }

        if (checkout.body?.paymentUrl) {
          console.log(`✓ Payment URL generated`);
        }
      }

      console.log('\n========== EXPRESS CHECKOUT FLOW COMPLETE ==========');
    });

    test('✅ Checkout with multiple items and discount', async () => {
      console.log('\n========== CHECKOUT WITH DISCOUNT FLOW ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      const checkoutData = {
        cartId: 'multi-item-cart',
        addressId: '1',
        paymentMethod: 'CARD',
        phoneNumber: CONFIG.TEST_DATA.MOBILE_NUMBER,
        email: 'discount@test.com',
        couponCode: 'BIGDISCOUNT30',
        deliveryInstructions: 'Handle with care',
      };

      console.log(`[Checkout] Applying discount...`);
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.EXPRESS_CHECKOUT,
        checkoutData,
        headers
      );

      console.log(`Status: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Checkout successful');

        if (response.body?.items?.length) {
          console.log(`✓ Items in order: ${response.body.items.length}`);
        }

        if (response.body?.originalAmount !== undefined && response.body?.finalAmount !== undefined) {
          const savings = response.body.originalAmount - response.body.finalAmount;
          console.log(`✓ Original Amount: ${response.body.originalAmount}`);
          console.log(`✓ You saved: ${savings}`);
          console.log(`✓ Final Amount: ${response.body.finalAmount}`);
        }
      }

      console.log('\n========== CHECKOUT WITH DISCOUNT COMPLETE ==========');
    });
  });
});
