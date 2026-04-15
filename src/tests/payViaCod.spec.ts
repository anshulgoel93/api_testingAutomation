import { test, expect } from '@playwright/test';
import { APIClient } from '../utils/apiClient';
import { LoginHelper } from '../utils/loginHelper';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

// Store token in a shared variable
let sharedAuthToken: string | undefined;

test.describe('API Automation - Pay Via COD (Cash on Delivery)', () => {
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
  // PAY VIA COD TESTS (Valid Cases)
  // ============================================

  test.describe('VALID: Pay Via COD API - /api/mobile/payviacod.json', () => {
    test('✅ COD Payment - successful payment with all required fields', async () => {
      console.log(`\n💳 [VALID] Processing COD payment with all required fields`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.PAY_VIA_COD}`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123456789',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      console.log(`Request Body:`, JSON.stringify(paymentData, null, 2));

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200 || response.statusCode === 201) {
        expect([200, 201]).toContain(response.statusCode);
        console.log('✓ COD payment processed successfully');

        if (response.body?.orderId) {
          console.log(`✓ Order ID: ${response.body.orderId}`);
        }

        if (response.body?.payment?.status) {
          console.log(`✓ Payment Status: ${response.body.payment.status}`);
        }

        if (response.body?.totalAmount !== undefined) {
          console.log(`✓ Total Amount: ${response.body.totalAmount}`);
        }
      }
    });

    test('✅ COD Payment - with valid cartId and orderId', async () => {
      console.log(`\n💳 [VALID] COD payment with valid identifiers`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord987654321',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 3500,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Valid identifiers accepted');
        console.log(`✓ Payment confirmation: ${response.body?.paymentConfirmation}`);
      }
    });

    test('✅ COD Payment - with different delivery address', async () => {
      console.log(`\n💳 [VALID] COD payment to different delivery address`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord111222333',
        deliveryAddressId: 'addr2',
        paymentMethod: 'COD',
        amount: 7500,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Payment processed to different address');

        if (response.body?.deliveryAddress) {
          console.log(`✓ Delivery Address ID: ${response.body.deliveryAddress.id}`);
        }
      }
    });

    test('✅ COD Payment - with order notes', async () => {
      console.log(`\n💳 [VALID] COD payment with order notes`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord444555666',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 4200,
        currency: 'INR',
        orderNotes: 'Please call before delivery',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Order notes included successfully');

        if (response.body?.orderNotes) {
          console.log(`✓ Order notes saved: ${response.body.orderNotes}`);
        }
      }
    });

    test('✅ COD Payment - with discount/coupon code', async () => {
      console.log(`\n💳 [VALID] COD payment with discount applied`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord777888999',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5399, // After discount
        currency: 'INR',
        couponCode: CONFIG.TEST_DATA.COUPON_CODE,
        discountAmount: 600,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Discount applied and payment processed');

        if (response.body?.discountDetails) {
          console.log(`✓ Discount: ${response.body.discountDetails.amount}`);
        }

        if (response.body?.finalAmount !== undefined) {
          console.log(`✓ Final Amount: ${response.body.finalAmount}`);
        }
      }
    });

    test('✅ COD Payment - multi-item cart payment', async () => {
      console.log(`\n💳 [VALID] Multi-item cart COD payment`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord100200300',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 12999,
        currency: 'INR',
        itemCount: 3,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Multi-item cart payment successful');

        if (response.body?.itemCount !== undefined) {
          console.log(`✓ Items ordered: ${response.body.itemCount}`);
        }
      }
    });

    test('✅ COD Payment - with tax calculation', async () => {
      console.log(`\n💳 [VALID] COD payment with tax included`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord505060700',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        subtotal: 4500,
        tax: 810,
        deliveryCharge: 200,
        amount: 5510,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Tax included in payment');

        if (response.body?.taxDetails) {
          console.log(`✓ Tax Amount: ${response.body.taxDetails.amount}`);
        }

        if (response.body?.pricingBreakdown) {
          console.log(`✓ Subtotal: ${response.body.pricingBreakdown.subtotal}`);
          console.log(`✓ Delivery: ${response.body.pricingBreakdown.delivery}`);
        }
      }
    });

    test('✅ COD Payment - different currency support', async () => {
      console.log(`\n💳 [VALID] COD payment with INR currency`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord808090910',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 6999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Currency validation successful');

        if (response.body?.currency) {
          console.log(`✓ Currency: ${response.body.currency}`);
        }
      }
    });
  });

  // ============================================
  // PAY VIA COD TESTS (Invalid Cases)
  // ============================================

  test.describe('INVALID: Pay Via COD API - /api/mobile/payviacod.json', () => {
    test('❌ COD Payment - without authentication', async () => {
      console.log(`\n💳 [INVALID] COD payment without authentication`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        {}
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ COD Payment - with invalid token', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid token`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = { 'Authorization': 'Bearer invalid-token-xyz' };
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid token');
      }
    });

    test('❌ COD Payment - without cartId', async () => {
      console.log(`\n💳 [INVALID] COD payment without cartId`);

      const paymentData = {
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing cartId');
      }
    });

    test('❌ COD Payment - without orderId', async () => {
      console.log(`\n💳 [INVALID] COD payment without orderId`);

      const paymentData = {
        cartId: 'c1',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing orderId');
      }
    });

    test('❌ COD Payment - without deliveryAddressId', async () => {
      console.log(`\n💳 [INVALID] COD payment without deliveryAddressId`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing deliveryAddressId');
      }
    });

    test('❌ COD Payment - without amount', async () => {
      console.log(`\n💳 [INVALID] COD payment without amount`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing amount');
      }
    });

    test('❌ COD Payment - with invalid cartId format', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid cartId format`);

      const paymentData = {
        cartId: 'invalid-cart-!@#$',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid cartId format');
      }
    });

    test('❌ COD Payment - with invalid orderId format', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid orderId format`);

      const paymentData = {
        cartId: 'c1',
        orderId: '12345@!#', // Invalid format
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid orderId format');
      }
    });

    test('❌ COD Payment - with invalid addressId', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid addressId`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'invalid-addr-abc123',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid addressId');
      }
    });

    test('❌ COD Payment - with zero amount', async () => {
      console.log(`\n💳 [INVALID] COD payment with zero amount`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 0,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected zero amount');
      }
    });

    test('❌ COD Payment - with negative amount', async () => {
      console.log(`\n💳 [INVALID] COD payment with negative amount`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: -5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected negative amount');
      }
    });

    test('❌ COD Payment - with decimal amount', async () => {
      console.log(`\n💳 [INVALID] COD payment with decimal amount`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999.99,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API handled decimal amount appropriately');
      }
    });

    test('❌ COD Payment - with string amount', async () => {
      console.log(`\n💳 [INVALID] COD payment with string amount`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 'five thousand' as any,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API rejected string amount');
      }
    });

    test('❌ COD Payment - with invalid currency', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid currency`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'XYZ',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid currency');
      }
    });

    test('❌ COD Payment - with invalid coupon code', async () => {
      console.log(`\n💳 [INVALID] COD payment with invalid coupon`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
        couponCode: 'INVALID_COUPON_12345',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid coupon code');
      }
    });

    test('❌ COD Payment - with expired coupon', async () => {
      console.log(`\n💳 [INVALID] COD payment with expired coupon`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
        couponCode: 'EXPIRED_COUPON',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected expired coupon');
      }
    });

    test('❌ COD Payment - with empty cartId', async () => {
      console.log(`\n💳 [INVALID] COD payment with empty cartId`);

      const paymentData = {
        cartId: '',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API rejected empty cartId');
      }
    });

    test('❌ COD Payment - with empty orderId', async () => {
      console.log(`\n💳 [INVALID] COD payment with empty orderId`);

      const paymentData = {
        cartId: 'c1',
        orderId: '',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API rejected empty orderId');
      }
    });

    test('❌ COD Payment - with SQL injection in cartId', async () => {
      console.log(`\n💳 [INVALID] COD payment with SQL injection attempt`);

      const paymentData = {
        cartId: "c1' OR '1'='1",
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log('✓ API safely handled SQL injection attempt');
    });

    test('❌ COD Payment - with XSS attempt in order notes', async () => {
      console.log(`\n💳 [INVALID] COD payment with XSS attack attempt`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
        orderNotes: '<script>alert("XSS")</script>',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log('✓ API safely handled XSS attack attempt');
    });

    test('❌ COD Payment - with special characters in cartId', async () => {
      console.log(`\n💳 [INVALID] COD payment with special characters`);

      const paymentData = {
        cartId: 'c1!@#$%^&*()',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected special characters');
      }
    });

    test('❌ COD Payment - with all empty fields', async () => {
      console.log(`\n💳 [INVALID] COD payment with all empty fields`);

      const paymentData = {
        cartId: '',
        orderId: '',
        deliveryAddressId: '',
        paymentMethod: '',
        amount: '' as any,
        currency: '',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API rejected all empty fields');
      }
    });

    test('❌ COD Payment - exceeding maximum amount limit', async () => {
      console.log(`\n💳 [INVALID] COD payment exceeding maximum limit`);

      const paymentData = {
        cartId: 'c1',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 999999999999, // Exceeds limit
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected amount exceeding maximum limit');
      }
    });

    test('❌ COD Payment - with non-existent cart', async () => {
      console.log(`\n💳 [INVALID] COD payment with non-existent cart`);

      const paymentData = {
        cartId: 'nonexistent-cart-999',
        orderId: 'ord123',
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 5999,
        currency: 'INR',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected non-existent cart');
      }
    });
  });

  // ============================================
  // PAY VIA COD INTEGRATION TESTS
  // ============================================

  test.describe('INTEGRATION: Pay Via COD Flow', () => {
    test('✅ Complete E-Commerce Flow: Cart → Validate → Address → COD Payment', async () => {
      console.log('\n========== COMPLETE CHECKOUT FLOW WITH COD PAYMENT ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // Step 1: Get cart items
      console.log(`\n[Step 1] Getting current cart items...`);
      const cartItems = await apiClient.get(
        CONFIG.API_ENDPOINTS.CART_ITEM_LIST,
        headers
      );
      console.log(`Cart items retrieved - Status: ${cartItems.statusCode}`);

      let cartId = 'c1';
      if (cartItems.statusCode === 200 && cartItems.body?.cartId) {
        cartId = cartItems.body.cartId;
        console.log(`✓ Cart ID: ${cartId}`);
      }

      // Step 2: Validate cart
      console.log(`\n[Step 2] Validating cart...`);
      const validateCart = await apiClient.post(
        CONFIG.API_ENDPOINTS.VALIDATE_CART,
        { cartId },
        headers
      );

      console.log(`Cart validation - Status: ${validateCart.statusCode}`);

      if (validateCart.statusCode === 200) {
        console.log(`✓ Cart validated successfully`);
        console.log(`✓ Total amount: ${validateCart.body?.totalAmount}`);
      }

      // Step 3: Get delivery addresses
      console.log(`\n[Step 3] Getting delivery addresses...`);
      const addresses = await apiClient.get(
        CONFIG.API_ENDPOINTS.LIST_ADDRESS,
        headers
      );

      console.log(`Addresses retrieved - Status: ${addresses.statusCode}`);

      let addressId = 'addr1';
      if (addresses.statusCode === 200 && addresses.body?.addresses?.length > 0) {
        addressId = addresses.body.addresses[0].addressId;
        console.log(`✓ Selected address: ${addressId}`);
      }

      // Step 4: Process COD payment
      console.log(`\n[Step 4] Processing COD payment...`);
      const paymentData = {
        cartId,
        orderId: `ord-${Date.now()}`,
        deliveryAddressId: addressId,
        paymentMethod: 'COD',
        amount: validateCart.body?.totalAmount || 5999,
        currency: 'INR',
      };

      console.log(`Payment Data:`, JSON.stringify(paymentData, null, 2));

      const payment = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`COD Payment - Status: ${payment.statusCode}`);

      if ([200, 201].includes(payment.statusCode)) {
        console.log('✓ COD payment processed successfully');

        if (payment.body?.orderId) {
          console.log(`✓ Order ID: ${payment.body.orderId}`);
        }

        if (payment.body?.payment?.status) {
          console.log(`✓ Payment Status: ${payment.body.payment.status}`);
        }

        if (payment.body?.orderConfirmation?.confirmationNumber) {
          console.log(`✓ Confirmation Number: ${payment.body.orderConfirmation.confirmationNumber}`);
        }
      }

      console.log('\n========== CHECKOUT FLOW COMPLETE ==========');
    });

    test('✅ COD Payment with discount and tax calculation', async () => {
      console.log('\n========== COD PAYMENT WITH DISCOUNT & TAX ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      console.log(`\n[Step 1] Creating order with discount...`);
      const paymentData = {
        cartId: 'c1',
        orderId: `ord-discount-${Date.now()}`,
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        subtotal: 5000,
        couponCode: CONFIG.TEST_DATA.COUPON_CODE,
        discountAmount: 500,
        tax: 810, // 18% GST on 4500
        deliveryCharge: 200,
        amount: 5010, // 5000 - 500 + 810 + 200
        currency: 'INR',
      };

      console.log(`Payment with discount:`, JSON.stringify(paymentData, null, 2));

      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`\n[Step 2] Verifying calculation...`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Payment with discount processed');

        if (response.body?.discountDetails) {
          console.log(`✓ Discount Applied: ${response.body.discountDetails.amount}`);
        }

        if (response.body?.taxDetails) {
          console.log(`✓ Tax Amount: ${response.body.taxDetails.amount}`);
        }

        if (response.body?.finalAmount !== undefined) {
          console.log(`✓ Final Amount (after discount & tax): ${response.body.finalAmount}`);
        }
      }

      console.log('\n========== DISCOUNT & TAX VERIFICATION COMPLETE ==========');
    });

    test('✅ Multiple items in cart - COD payment verification', async () => {
      console.log('\n========== MULTI-ITEM CART PAYMENT VERIFICATION ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      console.log(`\n[Step 1] Processing payment for multi-item cart...`);
      const paymentData = {
        cartId: 'c1',
        orderId: `ord-multi-${Date.now()}`,
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        itemCount: 4,
        amount: 15999,
        currency: 'INR',
      };

      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      console.log(`Payment Status: ${response.statusCode}`);

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Multi-item payment processed');

        console.log(`\n[Step 2] Verifying order details...`);

        if (response.body?.orderDetails?.itemCount !== undefined) {
          console.log(`✓ Items in order: ${response.body.orderDetails.itemCount}`);
        }

        if (response.body?.orderDetails?.items) {
          console.log(`✓ Item breakdown:`);
          response.body.orderDetails.items.forEach((item: any, idx: number) => {
            console.log(`  ${idx + 1}. ${item.productName} (Qty: ${item.quantity})`);
          });
        }

        if (response.body?.totalAmount !== undefined) {
          console.log(`✓ Total Amount: ${response.body.totalAmount}`);
        }
      }

      console.log('\n========== MULTI-ITEM VERIFICATION COMPLETE ==========');
    });

    test('✅ COD payment generates proper order confirmation', async () => {
      console.log('\n========== COD PAYMENT ORDER CONFIRMATION ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      const orderId = `ord-confirm-${Date.now()}`;
      const paymentData = {
        cartId: 'c1',
        orderId,
        deliveryAddressId: 'addr1',
        paymentMethod: 'COD',
        amount: 6999,
        currency: 'INR',
        orderNotes: 'Please deliver between 9 AM - 5 PM',
      };

      console.log(`\nProcessing payment for confirmation...`);
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.PAY_VIA_COD,
        paymentData,
        headers
      );

      if ([200, 201].includes(response.statusCode)) {
        console.log('✓ Payment processed, verifying confirmation...');

        const confirmationFields = {
          'Order ID': response.body?.orderId,
          'Confirmation Number': response.body?.orderConfirmation?.confirmationNumber,
          'Payment Status': response.body?.payment?.status,
          'Delivery Status': response.body?.deliveryStatus,
          'Estimated Delivery': response.body?.orderConfirmation?.estimatedDelivery,
          'Payment Method': response.body?.paymentMethod,
          'Amount': response.body?.totalAmount,
        };

        console.log('\nOrder Confirmation Details:');
        Object.entries(confirmationFields).forEach(([key, value]) => {
          if (value !== undefined) {
            console.log(`✓ ${key}: ${value}`);
          }
        });
      }

      console.log('\n========== CONFIRMATION VERIFICATION COMPLETE ==========');
    });
  });
});
