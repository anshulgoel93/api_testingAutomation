# 🚀 Cart & Address API Automation - Comprehensive Test Summary

## Overview
Complete test suite with **Positive and Negative test cases** for all Cart and Address Management APIs.

---

## 📋 Test Coverage by API

### 1. **Cart Item List API** - `/api/mobile/cartitemlist.json`
**Method:** GET

#### ✅ POSITIVE TESTS (3 tests)
- ✓ Get cart items - authenticated user with existing cart
- ✓ Get cart items - verify response structure
- ✓ Get cart items - verify data types

**Validations:**
- Status code is 200
- Response contains `items` array
- Items have required fields (productId, quantity)
- Data types are correct (numbers for prices/quantities)
- CartId is captured for future use

#### ❌ NEGATIVE TESTS (3 tests)
- ✗ Get cart items without authentication (expects 401)
- ✗ Get cart items with invalid token (expects 401/403)
- ✗ Get cart items with expired token (expects 401/403)

**Edge Cases Covered:**
- Missing authorization header
- Invalid JWT token
- Expired token scenarios

---

### 2. **Validate Cart API** - `/api/mobile/validatecart.json?pincode=226004&cartId=c1`
**Method:** GET
**Parameters:** pincode (required), cartId (required)

#### ✅ POSITIVE TESTS (3 tests)
- ✓ Validate cart with valid pincode and cart ID
- ✓ Validate cart - verify response fields
- ✓ Validate cart with multiple valid pincodes (226004, 110001, 400001)

**Validations:**
- Status code is 200
- Response contains `isValid` boolean field
- CartId is returned
- Delivery charges are calculated if applicable
- Works with different pincodes

#### ❌ NEGATIVE TESTS (6 tests)
- ✗ Validate cart with invalid/non-existent pincode (000000)
- ✗ Validate cart missing pincode parameter (expects 400/422)
- ✗ Validate cart missing cartId parameter (expects 400/422)
- ✗ Validate cart with invalid cartId format (expects 400/404)
- ✗ Validate cart without authentication (expects 401)
- ✗ Validate cart with non-numeric pincode (ABCDEF)

**Edge Cases Covered:**
- Missing required parameters
- Invalid parameter formats
- Non-serviceable pincodes
- Non-numeric input validation
- Authentication checks

---

### 3. **Remove from Cart API** - `/api/mobile/removefromcart.json`
**Method:** POST
**Request Body:** { cartId, itemId }

#### ✅ POSITIVE TESTS (2 tests)
- ✓ Remove item from cart with valid cart and item ID
- ✓ Remove item from cart - verify response after removal

**Validations:**
- Status code is 200
- Cart ID is confirmed
- Remaining items count is provided
- Success status in response

#### ❌ NEGATIVE TESTS (6 tests)
- ✗ Remove item with invalid cartId (expects 400/404)
- ✗ Remove item with invalid itemId (expects 400/404)
- ✗ Remove item without cartId field (expects 400/422)
- ✗ Remove item without itemId field (expects 400/422)
- ✗ Remove item without authentication (expects 401)
- ✗ Remove same item twice (second removal should fail)

**Edge Cases Covered:**
- Invalid IDs
- Missing required fields
- Duplicate removal attempts
- Authentication required
- Idempotency check

---

### 4. **List Address API** - `/api/mobile/listaddress.json`
**Method:** GET

#### ✅ POSITIVE TESTS (3 tests)
- ✓ Get list of addresses - authenticated user
- ✓ Get list of addresses - verify response structure
- ✓ Get list of addresses - verify address fields (id, name, phone, city, pincode, isDefault)

**Validations:**
- Status code is 200
- Addresses returned as array
- Each address has expected fields
- Address IDs are captured for deletion

#### ❌ NEGATIVE TESTS (2 tests)
- ✗ Get addresses without authentication (expects 401)
- ✗ Get addresses with invalid token (expects 401/403)

**Edge Cases Covered:**
- Authentication validation
- Empty address list handling
- Field presence verification

---

### 5. **Add/Update Address API** - `/api/mobile/addupdateaddress.json?lang=en`
**Method:** POST
**Parameters:** lang (language code)

#### ✅ POSITIVE TESTS (5 tests)
- ✓ Add new address with all required fields
- ✓ Update existing address with valid address ID
- ✓ Add address with different language parameters (en, hi, es)
- ✓ Verify response contains all required fields
- ✓ Verify addressId is returned in response

**Request Fields:**
- name (required)
- phone (required)
- email (required)
- addressLine1 (required)
- addressLine2 (optional)
- city (required)
- state (required)
- pincode (required)
- isDefault (optional)

**Validations:**
- Status code is 200 or 201
- AddressId is returned
- Success indicator in response
- Message is provided
- Supports multiple languages

#### ❌ NEGATIVE TESTS (8 tests)
- ✗ Add address without name field (expects 400/422)
- ✗ Add address without pincode field (expects 400/422)
- ✗ Add address with invalid email format (expects 400/422)
- ✗ Add address with invalid phone format (expects 400/422)
- ✗ Add address with invalid pincode format (expects 400/422)
- ✗ Add address without authentication (expects 401)
- ✗ Add address with all empty fields (expects 400/422)
- ✗ Add address with missing required fields

**Edge Cases Covered:**
- Missing required fields
- Invalid email format (no @)
- Invalid phone (non-numeric)
- Invalid pincode (alphabetic)
- All empty fields
- Authentication validation

---

### 6. **Delete Address API** - `/api/mobile/deleteaddress.json`
**Method:** POST
**Request Body:** { addressId }

#### ✅ POSITIVE TESTS (2 tests)
- ✓ Delete address with valid address ID
- ✓ Delete address - verify address is removed from list

**Validations:**
- Status code is 200
- Message confirms deletion
- Address no longer appears in address list

#### ❌ NEGATIVE TESTS (5 tests)
- ✗ Delete address with invalid ID (expects 400/404)
- ✗ Delete address without addressId field (expects 400/422)
- ✗ Delete address without authentication (expects 401)
- ✗ Delete same address twice (second deletion should fail)
- ✗ Delete address with SQL injection attempt

**Edge Cases Covered:**
- Invalid address ID
- Missing required field
- Duplicate deletion prevention
- Security testing (SQL injection)
- Authentication validation

---

## 🔄 Integration Tests

### Complete Workflow Test
**Flow:** Cart Items → Validate Cart → List Addresses → Add Address → Verify → Delete Address

This test simulates a complete user journey:
1. Check existing cart items
2. Validate cart with pincode
3. Get existing addresses
4. Add new address
5. Verify new address is in the list
6. Delete the address
7. Verify deletion

---

## 📊 Test Statistics

| API Endpoint | Positive Tests | Negative Tests | Total |
|---|---|---|---|
| Cart Item List | 3 | 3 | 6 |
| Validate Cart | 3 | 6 | 9 |
| Remove from Cart | 2 | 6 | 8 |
| List Address | 3 | 2 | 5 |
| Add/Update Address | 5 | 8 | 13 |
| Delete Address | 2 | 5 | 7 |
| **Integration Flow** | 1 | - | 1 |
| **TOTAL** | **19** | **30** | **49** |

**Grand Total: 49 Test Cases**

---

## ✨ Test Features

### 1. **Authentication Handling**
- Uses shared authentication token across all tests
- Automatic login before tests begin
- Token reuse to improve performance

### 2. **Data Management**
- Dynamic CartId and AddressId capture from responses
- Environment variable storage for cross-test usage
- Automatic ID re-use in dependent tests

### 3. **Comprehensive Logging**
- Clear test names with emoji indicators
- Request/response logging for debugging
- Status code and full response body output
- Step-by-step workflow logging

### 4. **Error Handling**
- Handles both Success (200, 201) and Error (400, 401, 404, 422) responses
- Graceful fallback handling (e.g., using 'c1' if cart ID not found)
- Attempt count for retry scenarios

### 5. **Response Validation**
- Field presence validation
- Data type verification
- Array structure checks
- Optional vs required field handling
- Response structure consistency

### 6. **Security Testing**
- SQL injection attempt handling
- Invalid token scenarios
- Missing authentication headers
- Expired token simulations

---

## 🚀 How to Run

### Run All Tests
```bash
npx playwright test
```

### Run Cart & Address Tests Only
```bash
npx playwright test src/tests/cartAndAddressFlow.spec.ts
```

### Run Specific Test Suite
```bash
npx playwright test --grep "POSITIVE: Cart Item List"
```

### Run with Verbose Output
```bash
npx playwright test src/tests/cartAndAddressFlow.spec.ts --verbose
```

### Generate HTML Report
```bash
npx playwright show-report
```

---

## 📝 Configuration

All configuration is in `src/config/config.ts`:

```typescript
BASE_URL: 'https://uat.lockthedeal.com/api/mobile'
TEST_DATA: {
  MOBILE_NUMBER: '4567845678',
  OTP: '9876',
  PRODUCT_ID: '5874ca75e4b04de6f667f2f4',
  PIN_CODE: '122108',
  PINCODE_FOR_VALIDATION: '226004',
  LANGUAGE: 'en',
}
```

---

## ✅ Test Execution Flow

1. **Setup:** Initialize APIClient and LoginHelper
2. **Authentication:** Perform login once, store token
3. **Test Execution:** Run all tests with shared authentication
4. **Data Collection:** Capture CartId, AddressId from responses
5. **Verification:** Use captured IDs in dependent tests
6. **Cleanup:** Addresses are deleted (optional)
7. **Reporting:** Detailed console logs and test report

---

## 🎯 Coverage Checklist

- [x] All positive scenarios for each API
- [x] All negative scenarios for each API
- [x] Missing parameter validation
- [x] Invalid data format validation
- [x] Authentication/Authorization testing
- [x] Data type validation
- [x] Response structure validation
- [x] Field presence validation
- [x] Security testing (injection attempts)
- [x] Duplicate operation handling
- [x] Integration workflow testing
- [x] Cross-test data reusability
- [x] Comprehensive error responses

---

## 🔍 Test Naming Convention

- **✅ Tests:** Start with "✅" for positive cases
- **❌ Tests:** Start with "❌" for negative cases
- **[POSITIVE]:** Explicitly marked in console logs
- **[NEGATIVE]:** Explicitly marked in console logs

---

## 📈 Next Steps

1. Run the test suite: `npx playwright test`
2. Review the HTML report in `playwright-report/`
3. Check console logs for detailed execution flow
4. Verify all assertions pass
5. Integrate into CI/CD pipeline

---

**Created:** April 15, 2026
**Framework:** Playwright + TypeScript
**Total Test Cases:** 49
**Status:** ✅ Ready for Execution
