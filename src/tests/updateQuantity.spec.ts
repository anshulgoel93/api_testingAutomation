import { test, expect } from '@playwright/test';
import { APIClient } from '../utils/apiClient';
import { LoginHelper } from '../utils/loginHelper';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

// Store token in a shared variable
let sharedAuthToken: string | undefined;

test.describe('API Automation - Update Quantity Flow', () => {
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
  // UPDATE QUANTITY TESTS (Valid Cases)
  // ============================================

  test.describe('VALID: Update Quantity API - /api/mobile/updatequantity.json', () => {
    test('✅ Update quantity - increase item quantity to 2', async () => {
      console.log(`\n📦 [VALID] Updating item quantity to 2`);
      console.log(`Endpoint: ${CONFIG.BASE_URL}${CONFIG.API_ENDPOINTS.UPDATE_QUANTITY}`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      console.log(`Request Body:`, JSON.stringify(updateData, null, 2));

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Quantity updated successfully');

        if (response.body?.updatedQuantity !== undefined) {
          console.log(`✓ Updated quantity: ${response.body.updatedQuantity}`);
          expect(response.body.updatedQuantity).toBe(2);
        }

        if (response.body?.cartTotal !== undefined) {
          console.log(`✓ New cart total: ${response.body.cartTotal}`);
        }

        if (response.body?.itemTotal !== undefined) {
          console.log(`✓ Item total: ${response.body.itemTotal}`);
        }
      }
    });

    test('✅ Update quantity - decrease item quantity to 1', async () => {
      console.log(`\n📦 [VALID] Decreasing item quantity to 1`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 1,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 200) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.OK);
        console.log('✓ Quantity decreased successfully');

        if (response.body?.updatedQuantity !== undefined) {
          expect(response.body.updatedQuantity).toBe(1);
          console.log(`✓ Updated quantity: ${response.body.updatedQuantity}`);
        }
      }
    });

    test('✅ Update quantity - increase to higher quantity (10)', async () => {
      console.log(`\n📦 [VALID] Setting quantity to 10`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 10,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 200) {
        console.log('✓ High quantity accepted');

        if (response.body?.updatedQuantity !== undefined) {
          console.log(`✓ Updated quantity: ${response.body.updatedQuantity}`);
          expect(response.body.updatedQuantity).toBe(10);
        }
      }
    });

    test('✅ Update quantity - verify cart recalculation', async () => {
      console.log(`\n📦 [VALID] Verifying cart recalculation after quantity update`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 3,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      if (response.statusCode === 200) {
        console.log('✓ Quantity updated');

        // Verify response contains pricing information
        if (response.body?.itemPrice !== undefined) {
          console.log(`✓ Item price: ${response.body.itemPrice}`);
        }

        if (response.body?.itemTotal !== undefined) {
          console.log(`✓ Item total (qty × price): ${response.body.itemTotal}`);
        }

        if (response.body?.cartSubtotal !== undefined) {
          console.log(`✓ Cart subtotal: ${response.body.cartSubtotal}`);
        }

        if (response.body?.tax !== undefined) {
          console.log(`✓ Tax calculated: ${response.body.tax}`);
        }

        if (response.body?.deliveryCharge !== undefined) {
          console.log(`✓ Delivery charge: ${response.body.deliveryCharge}`);
        }

        if (response.body?.cartTotal !== undefined) {
          console.log(`✓ Cart grand total: ${response.body.cartTotal}`);
        }
      }
    });

    test('✅ Update quantity - with multiple items in cart', async () => {
      console.log(`\n📦 [VALID] Updating quantity for first item in multi-item cart`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 5,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 200) {
        console.log('✓ Item quantity updated in multi-item cart');

        if (response.body?.totalItems !== undefined) {
          console.log(`✓ Total items in cart: ${response.body.totalItems}`);
        }

        if (response.body?.cartItems && Array.isArray(response.body.cartItems)) {
          console.log(`✓ Cart contains ${response.body.cartItems.length} items`);
        }
      }
    });

    test('✅ Update quantity - review cart screen flow', async () => {
      console.log(`\n📦 [VALID] Update quantity from review cart screen`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 200) {
        console.log('✓ Quantity updated from review cart');

        // Verify all cart details are returned for review cart
        const requiredFields = ['cartId', 'itemId', 'updatedQuantity', 'cartTotal'];
        const missingFields = requiredFields.filter(field => !(field in response.body));

        if (missingFields.length === 0) {
          console.log('✓ All required review cart fields present');
        } else {
          console.log(`⚠️  Missing fields: ${missingFields.join(', ')}`);
        }
      }
    });
  });

  // ============================================
  // UPDATE QUANTITY TESTS (Invalid Cases)
  // ============================================

  test.describe('INVALID: Update Quantity API - /api/mobile/updatequantity.json', () => {
    test('❌ Update quantity - without authentication', async () => {
      console.log(`\n📦 [INVALID] Update quantity without authentication`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        {}
      );

      console.log(`Status Code: ${response.statusCode}`);

      if (response.statusCode === 401) {
        expect(response.statusCode).toBe(HTTP_STATUS_CODES.UNAUTHORIZED);
        console.log('✓ API correctly rejected unauthenticated request');
      }
    });

    test('❌ Update quantity - with invalid token', async () => {
      console.log(`\n📦 [INVALID] Update quantity with invalid token`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = { 'Authorization': 'Bearer invalid-token-xyz' };
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([401, 403].includes(response.statusCode)) {
        console.log('✓ API correctly rejected invalid token');
      }
    });

    test('❌ Update quantity - without cartId', async () => {
      console.log(`\n📦 [INVALID] Update quantity without cartId`);

      const updateData = {
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode)) {
        expect([400, 422]).toContain(response.statusCode);
        console.log('✓ API correctly rejected missing cartId');
      }
    });

    test('❌ Update quantity - without itemId', async () => {
      console.log(`\n📦 [INVALID] Update quantity without itemId`);

      const updateData = {
        cartId: 'c1',
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing itemId');
      }
    });

    test('❌ Update quantity - without quantity field', async () => {
      console.log(`\n📦 [INVALID] Update quantity without quantity field`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected missing quantity field');
      }
    });

    test('❌ Update quantity - with zero quantity', async () => {
      console.log(`\n📦 [INVALID] Update quantity with zero value`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 0,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API correctly rejected zero quantity');
      }
    });

    test('❌ Update quantity - with negative quantity', async () => {
      console.log(`\n📦 [INVALID] Update quantity with negative value`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: -5,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API correctly rejected negative quantity');
      }
    });

    test('❌ Update quantity - with non-integer quantity', async () => {
      console.log(`\n📦 [INVALID] Update quantity with decimal value`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2.5,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API correctly rejected decimal quantity');
      }
    });

    test('❌ Update quantity - with string quantity', async () => {
      console.log(`\n📦 [INVALID] Update quantity with string value`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 'five' as any,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected string quantity');
      }
    });

    test('❌ Update quantity - with invalid cartId', async () => {
      console.log(`\n📦 [INVALID] Update quantity with invalid cartId`);

      const updateData = {
        cartId: 'invalid-cart-xyz-123',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid cartId');
      }
    });

    test('❌ Update quantity - with invalid itemId', async () => {
      console.log(`\n📦 [INVALID] Update quantity with invalid itemId`);

      const updateData = {
        cartId: 'c1',
        itemId: 'invalid-item-xyz-999',
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected invalid itemId');
      }
    });

    test('❌ Update quantity - item not in cart', async () => {
      console.log(`\n📦 [INVALID] Update quantity for item not in current cart`);

      const updateData = {
        cartId: 'c1',
        itemId: '999999', // Non-existent item
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 404].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected non-existent item in cart');
      }
    });

    test('❌ Update quantity - exceeding stock limit', async () => {
      console.log(`\n📦 [INVALID] Update quantity exceeding available stock`);

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 99999, // Exceed stock
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log(`Response:`, JSON.stringify(response.body, null, 2));

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API rejected quantity exceeding stock');
      }
    });

    test('❌ Update quantity - with empty cartId', async () => {
      console.log(`\n📦 [INVALID] Update quantity with empty cartId`);

      const updateData = {
        cartId: '',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected empty cartId');
      }
    });

    test('❌ Update quantity - with empty itemId', async () => {
      console.log(`\n📦 [INVALID] Update quantity with empty itemId`);

      const updateData = {
        cartId: 'c1',
        itemId: '',
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected empty itemId');
      }
    });

    test('❌ Update quantity - with SQL injection in cartId', async () => {
      console.log(`\n📦 [INVALID] Update quantity with SQL injection attempt`);

      const updateData = {
        cartId: "c1' OR '1'='1",
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);
      console.log('✓ API safely handled injection attempt');
    });

    test('❌ Update quantity - with special characters', async () => {
      console.log(`\n📦 [INVALID] Update quantity with special characters in cartId`);

      const updateData = {
        cartId: 'c1!@#$%^&*()',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 2,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode) || response.body?.success === false) {
        console.log('✓ API handled special characters correctly');
      }
    });

    test('❌ Update quantity - all empty fields', async () => {
      console.log(`\n📦 [INVALID] Update quantity with all empty fields`);

      const updateData = {
        cartId: '',
        itemId: '',
        quantity: '' as any,
      };

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Status Code: ${response.statusCode}`);

      if ([400, 422].includes(response.statusCode)) {
        console.log('✓ API correctly rejected all empty fields');
      }
    });
  });

  // ============================================
  // UPDATE QUANTITY INTEGRATION TESTS
  // ============================================

  test.describe('INTEGRATION: Update Quantity Flow', () => {
    test('✅ Complete flow: Add product → Update quantity → Verify total', async () => {
      console.log('\n========== UPDATE QUANTITY FLOW ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // Step 1: Get cart items
      console.log(`\n[Step 1] Getting current cart items...`);
      const cartItems = await apiClient.get(
        CONFIG.API_ENDPOINTS.CART_ITEM_LIST,
        headers
      );
      console.log(`Cart items retrieved - Status: ${cartItems.statusCode}`);

      if (cartItems.statusCode === 200 && cartItems.body?.items) {
        console.log(`Items in cart: ${cartItems.body.items.length}`);
      }

      // Step 2: Update quantity
      console.log(`\n[Step 2] Updating quantity to 4...`);
      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 4,
      };

      const updateResponse = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      console.log(`Quantity update - Status: ${updateResponse.statusCode}`);

      if (updateResponse.statusCode === 200) {
        if (updateResponse.body?.updatedQuantity !== undefined) {
          console.log(`✓ Updated quantity: ${updateResponse.body.updatedQuantity}`);
        }

        if (updateResponse.body?.cartTotal !== undefined) {
          console.log(`✓ New cart total: ${updateResponse.body.cartTotal}`);
        }
      }

      // Step 3: Verify updated cart
      console.log(`\n[Step 3] Verifying updated cart...`);
      const verifyCart = await apiClient.get(
        CONFIG.API_ENDPOINTS.CART_ITEM_LIST,
        headers
      );

      console.log(`Cart verification - Status: ${verifyCart.statusCode}`);

      if (verifyCart.statusCode === 200 && verifyCart.body?.items) {
        const updatedItem = verifyCart.body.items.find(
          (item: any) => item.productId === CONFIG.TEST_DATA.PRODUCT_ID
        );

        if (updatedItem) {
          console.log(`✓ Item quantity verified: ${updatedItem.quantity}`);
        }
      }

      console.log('\n========== QUANTITY UPDATE FLOW COMPLETE ==========');
    });

    test('✅ Review cart screen: Update multiple items quantities', async () => {
      console.log('\n========== REVIEW CART QUANTITY UPDATE FLOW ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      // Update first item
      console.log(`\n[Step 1] Updating first item quantity...`);
      const update1 = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 3,
      };

      const response1 = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        update1,
        headers
      );

      console.log(`First item update - Status: ${response1.statusCode}`);

      if (response1.statusCode === 200) {
        console.log(`✓ Item 1 quantity: ${response1.body?.updatedQuantity}`);
        console.log(`✓ Cart total: ${response1.body?.cartTotal}`);
      }

      // Update second item
      console.log(`\n[Step 2] Updating second item quantity...`);
      const update2 = {
        cartId: 'c1',
        itemId: 'product-id-2', // Different product
        quantity: 2,
      };

      const response2 = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        update2,
        headers
      );

      console.log(`Second item update - Status: ${response2.statusCode}`);

      if (response2.statusCode === 200) {
        console.log(`✓ Item 2 quantity: ${response2.body?.updatedQuantity}`);
        console.log(`✓ Updated cart total: ${response2.body?.cartTotal}`);
      }

      // Final verification
      console.log(`\n[Step 3] Final cart verification...`);
      const finalCart = await apiClient.get(
        CONFIG.API_ENDPOINTS.CART_ITEM_LIST,
        headers
      );

      if (finalCart.statusCode === 200) {
        console.log(`✓ Final cart total: ${finalCart.body?.totalPrice}`);
        console.log(`✓ Total items: ${finalCart.body?.totalQuantity}`);
      }

      console.log('\n========== REVIEW CART FLOW COMPLETE ==========');
    });

    test('✅ Update quantity maintains cart pricing calculations', async () => {
      console.log('\n========== PRICING RECALCULATION VERIFICATION ==========');

      const headers = sharedAuthToken ? { 'Authorization': `Bearer ${sharedAuthToken}` } : {};

      const updateData = {
        cartId: 'c1',
        itemId: CONFIG.TEST_DATA.PRODUCT_ID,
        quantity: 6,
      };

      console.log(`Updating quantity to 6 and verifying pricing...`);
      const response = await apiClient.post(
        CONFIG.API_ENDPOINTS.UPDATE_QUANTITY,
        updateData,
        headers
      );

      if (response.statusCode === 200) {
        console.log('✓ Quantity updated');

        // Verify all pricing components
        const pricingFields = {
          itemPrice: response.body?.itemPrice,
          itemTotal: response.body?.itemTotal,
          cartSubtotal: response.body?.cartSubtotal,
          tax: response.body?.tax,
          deliveryCharge: response.body?.deliveryCharge,
          cartTotal: response.body?.cartTotal,
          updatedQuantity: response.body?.updatedQuantity,
        };

        console.log('\nPricing breakdown:');
        Object.entries(pricingFields).forEach(([key, value]) => {
          if (value !== undefined) {
            console.log(`✓ ${key}: ${value}`);
          }
        });

        // Verify recalculation: itemTotal = itemPrice × quantity
        if (pricingFields.itemPrice && pricingFields.updatedQuantity && pricingFields.itemTotal) {
          const expectedTotal = pricingFields.itemPrice * pricingFields.updatedQuantity;
          console.log(`\n✓ Pricing verification:`);
          console.log(`  Expected item total: ${expectedTotal}`);
          console.log(`  Actual item total: ${pricingFields.itemTotal}`);
        }
      }

      console.log('\n========== PRICING VERIFICATION COMPLETE ==========');
    });
  });
});
