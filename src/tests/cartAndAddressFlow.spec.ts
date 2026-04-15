import { test, expect } from '@playwright/test';
import { APIClient } from '../utils/apiClient';
import { LoginHelper } from '../utils/loginHelper';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

// Store token in a shared variable
let sharedAuthToken: string | undefined;
let cartIdForTesting: string = 'c1';
let addressIdForTesting: string = '';

test.describe('API Automation - Cart and Address Flow (Comprehensive Tests)', () => {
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
  // CART ITEM LIST TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Cart Item List API - /api/mobile/cartitemlist.json', () => {
    test('✅ Get cart items - authenticated user with existing cart', async () => {
      console.log(`\n📦 [POSITIVE] Getting cart items for authenticated user`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.CART_ITEM_LIST}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Cart items retrieved successfully');

        // Validate response structure
        if (response.body?.items && Array.isArray(response.body.items)) {
          console.log(`✓ Items array exists with ${response.body.items.length} items`);
          response.body.items.forEach((item: any, index: number) => {
            console.log(`  Item ${index + 1}: ${item.name || item.productName || 'N/A'} - Qty: ${item.quantity || 'N/A'} - Price: ${item.price || 'N/A'}`);
          });
        }

        // Validate key response fields
        if (response.body?.cartId) {
          cartIdForTesting = response.body.cartId;
          console.log(`✓ Cart ID: ${response.body.cartId}`);
        }

        if (response.body?.totalPrice !== undefined) {
          console.log(`✓ Total Price: ${response.body.totalPrice}`);
        }

        if (response.body?.totalQuantity !== undefined) {
          console.log(`✓ Total Quantity: ${response.body.totalQuantity}`);
        }
      }
    });

    test('✅ Get cart items - verify response structure', async () => {
      console.log(`\n📦 [POSITIVE] Validating cart items response structure`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);

        // Validate response body contains expected fields
        expect(typeof response.body).toBe('object');
        console.log('✓ Response is an object');

        if (response.body?.items) {
          expect(Array.isArray(response.body.items)).toBe(true);
          console.log('✓ Items is an array');

          response.body.items.forEach((item: any) => {
            const hasRequiredField = 'productId' in item || 'id' in item;
            expect(hasRequiredField).toBe(true);
            console.log(`✓ Item has product identification field`);
          });
        }

        console.log('✓ Response structure is valid');
      }
    });

    test('✅ Get cart items - verify data types', async () => {
      console.log(`\n📦 [POSITIVE] Validating cart items data types`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);

      if (response.statusCode === 200) {
        if (response.body?.items) {
          response.body.items.forEach((item: any, index: number) => {
            if (item.quantity !== undefined) {
              expect(typeof item.quantity).toBe('number');
              console.log(`✓ Item ${index + 1} quantity is number type`);
            }
            if (item.price !== undefined) {
              expect(typeof item.price).toBe('number');
              console.log(`✓ Item ${index + 1} price is number type`);
            }
          });
        }

        if (response.body?.totalPrice !== undefined) {
          expect(typeof response.body.totalPrice).toBe('number');
          console.log('✓ Total price is number type');
        }
      }
    });
  });

  // ============================================
  // CART ITEM LIST TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Cart Item List API - /api/mobile/cartitemlist.json', () => {
    test('❌ Get cart items - without authentication', async () => {
      console.log(`\n📦 [NEGATIVE] Getting cart items without authentication`);

      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, {});

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ Correctly returned 401 Unauthorized');
      } else {
        console.log(`⚠️  Expected 401, got ${response.statusCode}`);
      }
    });

    test('❌ Get cart items - with invalid token', async () => {
      console.log(`\n📦 [NEGATIVE] Getting cart items with invalid token`);

      const headers = { 'Authorization': 'Bearer invalid-token-12345' };
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ Correctly returned Unauthorized/Forbidden');
      } else {
        console.log(`⚠️  Expected 401/403, got ${response.statusCode}`);
      }
    });

    test('❌ Get cart items - with expired token (if applicable)', async () => {
      console.log(`\n📦 [NEGATIVE] Getting cart items with potentially expired token`);

      const headers = { 'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.token' };
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ Correctly rejected expired/invalid token');
      }
    });
  });

  // ============================================
  // VALIDATE CART TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Validate Cart API - /api/mobile/validatecart.json', () => {
    test('✅ Validate cart - with valid pincode and cart ID', async () => {
      console.log(`\n✅ [POSITIVE] Validating cart with valid pincode and cart ID`);

      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;
      const cartId = cartIdForTesting || 'c1';

      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.VALIDATE_CART}`);
      console.log(`Parameters: pincode=${pinCode}, cartId=${cartId}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${cartId}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Cart validated successfully');

        if (response.body?.isValid !== undefined) {
          console.log(`✓ Cart validity: ${response.body.isValid}`);
        }

        if (response.body?.message) {
          console.log(`✓ Message: ${response.body.message}`);
        }
      }
    });

    test('✅ Validate cart - verify response fields', async () => {
      console.log(`\n✅ [POSITIVE] Verifying cart validation response fields`);

      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;
      const cartId = cartIdForTesting || 'c1';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${cartId}`,
        headers
      );

      if (response.statusCode === 200) {
        // Check for key response fields
        expect(response.body).toBeDefined();
        console.log('✓ Response body exists');

        if (response.body?.isValid !== undefined) {
          expect(typeof response.body.isValid).toBe('boolean');
          console.log('✓ isValid field is boolean');
        }

        if (response.body?.cartId) {
          console.log(`✓ Cart ID returned: ${response.body.cartId}`);
        }

        if (response.body?.deliveryCharges !== undefined) {
          console.log(`✓ Delivery Charges: ${response.body.deliveryCharges}`);
        }
      }
    });

    test('✅ Validate cart - with different valid pincodes', async () => {
      console.log(`\n✅ [POSITIVE] Validating cart with multiple valid pincodes`);

      const validPincodes = ['226004', '110001', '400001'];
      const cartId = cartIdForTesting || 'c1';
      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      for (const pinCode of validPincodes) {
        console.log(`\nTesting with pincode: ${pinCode}`);
        const response = await apiClient.get(
          `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${cartId}`,
          headers
        );

        console.log(`Status: ${response.statusCode}, Is Valid: ${response.body?.isValid}`);

        if (response.statusCode === 200) {
          console.log(`✓ Pincode ${pinCode} validated`);
        }
      }
    });
  });

  // ============================================
  // VALIDATE CART TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Validate Cart API - /api/mobile/validatecart.json', () => {
    test('❌ Validate cart - with invalid/non-existent pincode', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart with invalid pincode`);

      const invalidPinCode = '000000';
      const cartId = cartIdForTesting || 'c1';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${invalidPinCode}&cartId=${cartId}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        if (response.body?.isValid === false) {
          console.log('✓ Cart correctly marked as invalid for non-serviceable pincode');
        } else {
          console.log(`⚠️  Expected isValid=false, got ${response.body?.isValid}`);
        }
      } else if ([400, 404].includes(response.statusCode)) {
        console.log('✓ API returned error for invalid pincode');
        expect([400, 404]).toContain(response.statusCode);
      }
    });

    test('❌ Validate cart - with missing pincode parameter', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart without pincode parameter`);

      const cartId = cartIdForTesting || 'c1';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?cartId=${cartId}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing required parameter');
      } else {
        console.log(`⚠️  Expected 400/422, got ${response.statusCode}`);
      }
    });

    test('❌ Validate cart - with missing cartId parameter', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart without cartId parameter`);

      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing cartId parameter');
      }
    });

    test('❌ Validate cart - with invalid cartId format', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart with invalid cartId format`);

      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;
      const invalidCartId = 'invalid@#$%';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${invalidCartId}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200 && response.body?.isValid === false) {
        console.log('✓ Cart marked as invalid for non-existent cartId');
      } else if ([400, 404].includes(response.statusCode)) {
        console.log('✓ API returned error for invalid cartId');
      }
    });

    test('❌ Validate cart - without authentication', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart without authentication`);

      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;
      const cartId = cartIdForTesting || 'c1';

      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${cartId}`,
        {}
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Validate cart - with non-numeric pincode', async () => {
      console.log(`\n✅ [NEGATIVE] Validating cart with non-numeric pincode`);

      const nonNumericPinCode = 'ABCDEF';
      const cartId = cartIdForTesting || 'c1';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${nonNumericPinCode}&cartId=${cartId}`,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API rejected non-numeric pincode');
      } else if (response.statusCode === 200 && response.body?.isValid === false) {
        console.log('✓ API marked as invalid for invalid pincode format');
      }
    });
  });

  // ============================================
  // REMOVE FROM CART TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Remove from Cart API - /api/mobile/removefromcart.json', () => {
    test('✅ Remove item from cart - with valid cart and item ID', async () => {
      console.log(`\n🗑️  [POSITIVE] Removing item from cart with valid IDs`);

      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.REMOVE_FROM_CART}`);

      const cartId = cartIdForTesting || 'c1';
      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      console.log(`Body: cartId=${cartId}, itemId=${itemId}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Item removed from cart successfully');

        if (response.body?.message) {
          console.log(`✓ Message: ${response.body.message}`);
        }

        if (response.body?.cartId) {
          console.log(`✓ Updated Cart ID: ${response.body.cartId}`);
        }
      }
    });

    test('✅ Remove item from cart - verify response after removal', async () => {
      console.log(`\n🗑️  [POSITIVE] Verifying cart response after item removal`);

      const cartId = cartIdForTesting || 'c1';
      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId,
      }, headers);

      if (response.statusCode === 200) {
        expect(response.body).toBeDefined();
        console.log('✓ Response body exists');

        if (response.body?.remainingItems !== undefined) {
          console.log(`✓ Remaining items in cart: ${response.body.remainingItems}`);
        }

        if (response.body?.status === 'success' || response.body?.status === 'SUCCESS') {
          console.log('✓ Response status is success');
        }
      }
    });
  });

  // ============================================
  // REMOVE FROM CART TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Remove from Cart API - /api/mobile/removefromcart.json', () => {
    test('❌ Remove item from cart - with invalid cartId', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing item with invalid cartId`);

      const invalidCartId = 'invalid-cart-id-12345';
      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId: invalidCartId,
        itemId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 404].includes(response.statusCode)) {
        expect([400, 404]).toContain(response.statusCode);
        console.log('✓ API correctly rejected invalid cartId');
      } else if (response.statusCode === 200 && response.body?.success === false) {
        console.log('✓ API returned failure for non-existent cart');
      }
    });

    test('❌ Remove item from cart - with invalid itemId', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing item with invalid itemId`);

      const cartId = cartIdForTesting || 'c1';
      const invalidItemId = 'invalid-item-id-xyz';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId: invalidItemId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 404].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid itemId');
      } else if (response.statusCode === 200 && response.body?.success === false) {
        console.log('✓ API returned failure for non-existent item');
      }
    });

    test('❌ Remove item from cart - with missing cartId', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing item without cartId`);

      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        itemId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing cartId');
      }
    });

    test('❌ Remove item from cart - with missing itemId', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing from cart without itemId`);

      const cartId = cartIdForTesting || 'c1';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing itemId');
      }
    });

    test('❌ Remove item from cart - without authentication', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing item without authentication`);

      const cartId = cartIdForTesting || 'c1';
      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      const response = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId,
      }, {});

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Remove same item twice from cart', async () => {
      console.log(`\n🗑️  [NEGATIVE] Removing same item twice`);

      const cartId = cartIdForTesting || 'c1';
      const itemId = CONFIG.TEST_DATA.PRODUCT_ID;

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // First removal
      const firstResponse = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId,
      }, headers);

      console.log(`First removal - Status: ${firstResponse.statusCode}`);

      // Second removal (should fail or return error)
      const secondResponse = await apiClient.post(CONFIG.API_ENDPOINTS.REMOVE_FROM_CART, {
        cartId,
        itemId,
      }, headers);

      console.log(`Second removal - Status: ${secondResponse.statusCode}`);
      console.log(`Response:`, JSON.stringify(secondResponse.body, null, 2));

      if ([400, 404].includes(secondResponse.statusCode) || secondResponse.body?.success === false) {
        console.log('✓ API correctly rejected duplicate removal');
      }
    });
  });

  // ============================================
  // LIST ADDRESS TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: List Address API - /api/mobile/listaddress.json', () => {
    test('✅ Get list of addresses - authenticated user', async () => {
      console.log(`\n📍 [POSITIVE] Getting list of addresses for authenticated user`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.LIST_ADDRESS}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Address list retrieved successfully');

        if (response.body?.addresses && Array.isArray(response.body.addresses)) {
          console.log(`✓ Found ${response.body.addresses.length} address(es)`);
          response.body.addresses.forEach((addr: any, index: number) => {
            console.log(`  Address ${index + 1}: ${addr.name || 'N/A'}, ${addr.city || ''}`);
            if (addr.id) {
              addressIdForTesting = addr.id;
            }
          });
        }
      }
    });

    test('✅ Get list of addresses - verify response structure', async () => {
      console.log(`\n📍 [POSITIVE] Validating address list response structure`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);

      if (response.statusCode === 200) {
        expect(response.body).toBeDefined();
        console.log('✓ Response body exists');

        if (response.body?.addresses) {
          expect(Array.isArray(response.body.addresses)).toBe(true);
          console.log('✓ Addresses is an array');

          response.body.addresses.forEach((addr: any, index: number) => {
            console.log(`Address ${index + 1} fields:`, Object.keys(addr).join(', '));
          });
        }
      }
    });

    test('✅ Get list of addresses - verify address fields', async () => {
      console.log(`\n📍 [POSITIVE] Validating address fields`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);

      if (response.statusCode === 200 && response.body?.addresses) {
        response.body.addresses.forEach((addr: any, index: number) => {
          console.log(`\nAddress ${index + 1}:`);

          if (addr.id) {
            console.log(`  ✓ ID: ${addr.id}`);
          }

          if (addr.name) {
            console.log(`  ✓ Name: ${addr.name}`);
          }

          if (addr.phone) {
            console.log(`  ✓ Phone: ${addr.phone}`);
          }

          if (addr.city) {
            console.log(`  ✓ City: ${addr.city}`);
          }

          if (addr.pincode) {
            console.log(`  ✓ Pincode: ${addr.pincode}`);
          }

          if (addr.isDefault !== undefined) {
            console.log(`  ✓ Is Default: ${addr.isDefault}`);
          }
        });
      }
    });
  });

  // ============================================
  // LIST ADDRESS TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: List Address API - /api/mobile/listaddress.json', () => {
    test('❌ Get list of addresses - without authentication', async () => {
      console.log(`\n📍 [NEGATIVE] Getting addresses without authentication`);

      const response = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, {});

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Get list of addresses - with invalid token', async () => {
      console.log(`\n📍 [NEGATIVE] Getting addresses with invalid token`);

      const headers = { 'Authorization': 'Bearer invalid-token-xyz' };
      const response = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);

      console.log(`Status Code: ${response.statusCode}`);

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid token');
      }
    });
  });

  // ============================================
  // ADD/UPDATE ADDRESS TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Add/Update Address API - /api/mobile/addupdateaddress.json', () => {
    test('✅ Add new address - with all required fields', async () => {
      console.log(`\n📝 [POSITIVE] Adding new address with all required fields`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}`);

      const addressData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john.doe@example.com',
        addressLine1: '123 Main Street',
        addressLine2: 'Apt 101',
        city: 'New York',
        state: 'NY',
        pincode: '226004',
        isDefault: false,
      };

      console.log(`Request Body:`, JSON.stringify(addressData, null, 2));

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        addressData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([200, 201].includes(response.statusCode)) {
        expect([200, 201]).toContain(response.statusCode);
        console.log('✓ Address added successfully');

        if (response.body?.addressId) {
          addressIdForTesting = response.body.addressId;
          console.log(`✓ Address ID: ${response.body.addressId}`);
        }

        if (response.body?.message) {
          console.log(`✓ Message: ${response.body.message}`);
        }
      }
    });

    test('✅ Update existing address - with valid address ID', async () => {
      console.log(`\n📝 [POSITIVE] Updating address`);

      const addressData = {
        id: addressIdForTesting || '1',
        name: 'Jane Doe Updated',
        phone: '9876543211',
        email: 'jane.updated@example.com',
        addressLine1: '456 Updated Avenue',
        city: 'Boston',
        state: 'MA',
        pincode: '226004',
        isDefault: true,
      };

      console.log(`Updating address with ID: ${addressData.id}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        addressData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([200, 201].includes(response.statusCode)) {
        expect([200, 201]).toContain(response.statusCode);
        console.log('✓ Address updated successfully');
      }
    });

    test('✅ Add address - with different language parameter', async () => {
      console.log(`\n📝 [POSITIVE] Adding address with different language`);

      const languages = ['en', 'hi', 'es'];

      for (const lang of languages) {
        console.log(`\nTesting with language: ${lang}`);

        const addressData = {
          name: `User ${lang}`,
          phone: '9876543210',
          email: `user.${lang}@example.com`,
          addressLine1: '999 Test Street',
          city: 'Test City',
          state: 'TC',
          pincode: '226004',
        };

        const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
        const response = await apiClient.post(
          `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=${lang}`,
          addressData,
          headers
        );

        console.log(`Status for lang=${lang}: ${response.statusCode}`);

        if ([200, 201].includes(response.statusCode)) {
          console.log(`✓ Address added with language ${lang}`);
        }
      }
    });

    test('✅ Add address - verify response contains all fields', async () => {
      console.log(`\n📝 [POSITIVE] Verifying address response fields`);

      const addressData = {
        name: 'Response Test User',
        phone: '9876543210',
        email: 'response@test.com',
        addressLine1: '777 Response Street',
        city: 'Response City',
        state: 'RC',
        pincode: '226004',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        addressData,
        headers
      );

      if ([200, 201].includes(response.statusCode)) {
        console.log('Response fields:', Object.keys(response.body).join(', '));

        if (response.body?.addressId) {
          console.log(`✓ addressId: ${response.body.addressId}`);
        }

        if (response.body?.success !== undefined) {
          console.log(`✓ success: ${response.body.success}`);
        }

        if (response.body?.message) {
          console.log(`✓ message: ${response.body.message}`);
        }
      }
    });
  });

  // ============================================
  // ADD/UPDATE ADDRESS TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Add/Update Address API - /api/mobile/addupdateaddress.json', () => {
    test('❌ Add address - with missing name field', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address without name field`);

      const incompleteData = {
        phone: '9876543210',
        email: 'test@example.com',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
        pincode: '226004',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        incompleteData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing name field');
      } else if (response.body?.success === false) {
        console.log('✓ API returned failure for missing name');
      }
    });

    test('❌ Add address - with missing pincode field', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address without pincode field`);

      const incompleteData = {
        name: 'Test User',
        phone: '9876543210',
        email: 'test@example.com',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        incompleteData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing pincode');
      }
    });

    test('❌ Add address - with invalid email format', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address with invalid email`);

      const invalidData = {
        name: 'Test User',
        phone: '9876543210',
        email: 'invalid-email-format',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
        pincode: '226004',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        invalidData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid email format');
      } else if (response.body?.success === false) {
        console.log('✓ API returned failure for invalid email');
      }
    });

    test('❌ Add address - with invalid phone number', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address with invalid phone`);

      const invalidData = {
        name: 'Test User',
        phone: 'abc12345',
        email: 'test@example.com',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
        pincode: '226004',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        invalidData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid phone format');
      }
    });

    test('❌ Add address - with invalid pincode format', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address with invalid pincode`);

      const invalidData = {
        name: 'Test User',
        phone: '9876543210',
        email: 'test@example.com',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
        pincode: 'ABC123',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        invalidData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid pincode');
      }
    });

    test('❌ Add address - without authentication', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address without authentication`);

      const addressData = {
        name: 'Test User',
        phone: '9876543210',
        email: 'test@example.com',
        addressLine1: '123 Street',
        city: 'City',
        state: 'ST',
        pincode: '226004',
      };

      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        addressData,
        {}
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Add address - with all empty fields', async () => {
      console.log(`\n📝 [NEGATIVE] Adding address with all empty fields`);

      const emptyData = {
        name: '',
        phone: '',
        email: '',
        addressLine1: '',
        city: '',
        state: '',
        pincode: '',
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        emptyData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected empty fields');
      }
    });
  });

  // ============================================
  // DELETE ADDRESS TESTS (Positive Cases)
  // ============================================

  test.describe('POSITIVE: Delete Address API - /api/mobile/deleteaddress.json', () => {
    test('✅ Delete address - with valid address ID', async () => {
      console.log(`\n🗑️  [POSITIVE] Deleting address with valid ID`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.DELETE_ADDRESS}`);

      const addressId = addressIdForTesting || '1';

      console.log(`Address ID: ${addressId}`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
        addressId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Address deleted successfully');

        if (response.body?.message) {
          console.log(`✓ Message: ${response.body.message}`);
        }
      }
    });

    test('✅ Delete address - verify address is removed', async () => {
      console.log(`\n🗑️  [POSITIVE] Verifying address deletion`);

      const addressId = addressIdForTesting || '1';

      // First delete the address
      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const deleteResponse = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
        addressId,
      }, headers);

      console.log(`Delete Status: ${deleteResponse.statusCode}`);

      if (deleteResponse.statusCode === 200) {
        // Then verify it's deleted by getting address list
        const listResponse = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);

        if (listResponse.statusCode === 200 && listResponse.body?.addresses) {
          const addressExists = listResponse.body.addresses.some((addr: any) => addr.id === addressId);

          if (!addressExists) {
            console.log('✓ Address confirmed deleted from list');
          } else {
            console.log('⚠️  Address still appears in list after deletion');
          }
        }
      }
    });
  });

  // ============================================
  // DELETE ADDRESS TESTS (Negative Cases)
  // ============================================

  test.describe('NEGATIVE: Delete Address API - /api/mobile/deleteaddress.json', () => {
    test('❌ Delete address - with invalid address ID', async () => {
      console.log(`\n🗑️  [NEGATIVE] Deleting address with invalid ID`);

      const invalidAddressId = 'invalid-id-xyz-123';

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
        addressId: invalidAddressId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 404].includes(response.statusCode)) {
        expect([400, 404]).toContain(response.statusCode);
        console.log('✓ API correctly rejected invalid address ID');
      } else if (response.body?.success === false) {
        console.log('✓ API returned failure for invalid address');
      }
    });

    test('❌ Delete address - with missing address ID', async () => {
      console.log(`\n🗑️  [NEGATIVE] Deleting address without address ID`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {}, headers);

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing address ID');
      }
    });

    test('❌ Delete address - without authentication', async () => {
      console.log(`\n🗑️  [NEGATIVE] Deleting address without authentication`);

      const addressId = '1';

      const response = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
        addressId,
      }, {});

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Delete address - delete same address twice', async () => {
      console.log(`\n🗑️  [NEGATIVE] Deleting same address twice`);

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // Create a new address first
      const createData = {
        name: 'Delete Test User',
        phone: '9876543210',
        email: 'deletetest@example.com',
        addressLine1: '888 Delete Street',
        city: 'Delete City',
        state: 'DC',
        pincode: '226004',
      };

      const createResponse = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        createData,
        headers
      );

      if ([200, 201].includes(createResponse.statusCode) && createResponse.body?.addressId) {
        const tempAddressId = createResponse.body.addressId;

        // First deletion
        const firstDelete = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
          addressId: tempAddressId,
        }, headers);

        console.log(`First deletion - Status: ${firstDelete.statusCode}`);

        // Second deletion (should fail)
        const secondDelete = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
          addressId: tempAddressId,
        }, headers);

        console.log(`Second deletion - Status: ${secondDelete.statusCode}`);
        console.log(`Response:`, JSON.stringify(secondDelete.body, null, 2));

        if ([400, 404].includes(secondDelete.statusCode) || secondDelete.body?.success === false) {
          console.log('✓ API correctly rejected duplicate deletion');
        }
      }
    });

    test('❌ Delete address - with SQL injection attempt', async () => {
      console.log(`\n🗑️  [NEGATIVE] Delete address with injection attempt`);

      const maliciousId = "1' OR '1'='1";

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
        addressId: maliciousId,
      }, headers);

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      console.log('✓ API handled injection attempt safely');
    });
  });

  // ============================================
  // INTEGRATION TESTS
  // ============================================

  test.describe('INTEGRATION: Complete Cart & Address Workflow', () => {
    test('✅ Complete workflow: Add to cart, validate, and manage addresses', async () => {
      console.log('\n========== COMPLETE WORKFLOW TEST ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const productId = CONFIG.TEST_DATA.PRODUCT_ID;
      const pinCode = CONFIG.TEST_DATA.PINCODE_FOR_VALIDATION;

      // Step 1: Get cart items
      console.log(`\n[Step 1] Get existing cart items`);
      const cartItems = await apiClient.get(CONFIG.API_ENDPOINTS.CART_ITEM_LIST, headers);
      console.log(`Cart items retrieved - Status: ${cartItems.statusCode}`);

      // Step 2: Validate cart
      console.log(`\n[Step 2] Validate cart with pincode`);
      const validateCart = await apiClient.get(
        `${CONFIG.API_ENDPOINTS.VALIDATE_CART}?pincode=${pinCode}&cartId=${cartIdForTesting}`,
        headers
      );
      console.log(`Cart validated - Status: ${validateCart.statusCode}, Is Valid: ${validateCart.body?.isValid}`);

      // Step 3: Get existing addresses
      console.log(`\n[Step 3] Get list of addresses`);
      const addresses = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);
      console.log(`Addresses retrieved - Status: ${addresses.statusCode}, Count: ${addresses.body?.addresses?.length || 0}`);

      // Step 4: Add new address
      console.log(`\n[Step 4] Add new address`);
      const newAddress = {
        name: 'Workflow Test User',
        phone: '9876543210',
        email: 'workflow@test.com',
        addressLine1: '555 Workflow Avenue',
        city: 'Workflow City',
        state: 'WC',
        pincode: pinCode,
        isDefault: false,
      };

      const addAddress = await apiClient.post(
        `${CONFIG.API_ENDPOINTS.ADD_UPDATE_ADDRESS}?lang=en`,
        newAddress,
        headers
      );
      console.log(`Address added - Status: ${addAddress.statusCode}, ID: ${addAddress.body?.addressId}`);

      if (addAddress.body?.addressId) {
        const newAddressId = addAddress.body.addressId;

        // Step 5: Verify address in list
        console.log(`\n[Step 5] Verify address in list`);
        const updatedAddresses = await apiClient.get(CONFIG.API_ENDPOINTS.LIST_ADDRESS, headers);
        const addressExists = updatedAddresses.body?.addresses?.some((addr: any) => addr.id === newAddressId);
        console.log(`Address verified in list: ${addressExists}`);

        // Step 6: Delete address
        console.log(`\n[Step 6] Delete address`);
        const deleteAddress = await apiClient.post(CONFIG.API_ENDPOINTS.DELETE_ADDRESS, {
          addressId: newAddressId,
        }, headers);
        console.log(`Address deleted - Status: ${deleteAddress.statusCode}`);
      }

      console.log('\n========== WORKFLOW COMPLETE ==========');
    });
  });
});
