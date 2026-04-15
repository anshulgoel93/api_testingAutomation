# 📋 Complete Test Case Inventory

## Total: 49 Test Cases

---

## 📦 CART ITEM LIST API (`/api/mobile/cartitemlist.json`)
**Method:** GET | **Total Tests:** 6

### ✅ POSITIVE Test Cases (3)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 1 | Get cart items - authenticated user with existing cart | Fetch cart items for verified user | HTTP 200, Items array with products |
| 2 | Get cart items - verify response structure | Validate response format and required fields | Items array exists, correct structure |
| 3 | Get cart items - verify data types | Ensure numeric fields are numbers | Prices & quantities are number type |

### ❌ NEGATIVE Test Cases (3)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 4 | Get cart items - without authentication | Request without auth header | HTTP 401 Unauthorized |
| 5 | Get cart items - with invalid token | Use fake JWT token | HTTP 401/403 Error |
| 6 | Get cart items - with expired token | Use expired token | HTTP 401/403 Error |

---

## ✅ VALIDATE CART API (`/api/mobile/validatecart.json`)
**Method:** GET | **Parameters:** pincode, cartId | **Total Tests:** 9

### ✅ POSITIVE Test Cases (3)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 7 | Validate cart with valid pincode and cart ID | Check if cart is serviceable in given area | HTTP 200, isValid field |
| 8 | Validate cart - verify response fields | Ensure response contains all required fields | Contains isValid, cartId, delivery charges |
| 9 | Validate cart with multiple valid pincodes | Test with 226004, 110001, 400001 | HTTP 200 for each |

### ❌ NEGATIVE Test Cases (6)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 10 | Validate cart with invalid/non-existent pincode | Use pincode 000000 | isValid=false OR HTTP 400/404 |
| 11 | Validate cart missing pincode parameter | Omit pincode from query | HTTP 400/422 Bad Request |
| 12 | Validate cart missing cartId parameter | Omit cartId from query | HTTP 400/422 Bad Request |
| 13 | Validate cart with invalid cartId format | Use format: invalid@#$% | HTTP 400/404 or isValid=false |
| 14 | Validate cart without authentication | No auth header | HTTP 401 Unauthorized |
| 15 | Validate cart with non-numeric pincode | Use pincode: ABCDEF | HTTP 400/422 or isValid=false |

---

## 🗑️ REMOVE FROM CART API (`/api/mobile/removefromcart.json`)
**Method:** POST | **Request:** {cartId, itemId} | **Total Tests:** 8

### ✅ POSITIVE Test Cases (2)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 16 | Remove item from cart with valid cart and item ID | Delete product from cart | HTTP 200, item removed |
| 17 | Remove item from cart - verify response after removal | Check remaining items | remainingItems count returned |

### ❌ NEGATIVE Test Cases (6)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 18 | Remove item from cart with invalid cartId | Use invalid-cart-id-12345 | HTTP 400/404 or success=false |
| 19 | Remove item from cart with invalid itemId | Use invalid-item-id-xyz | HTTP 400/404 or success=false |
| 20 | Remove item from cart without cartId | Missing cartId field | HTTP 400/422 Bad Request |
| 21 | Remove item from cart without itemId | Missing itemId field | HTTP 400/422 Bad Request |
| 22 | Remove item from cart without authentication | No auth header | HTTP 401 Unauthorized |
| 23 | Remove same item twice from cart | Delete item, then delete again | Second attempt returns failure |

---

## 📍 LIST ADDRESS API (`/api/mobile/listaddress.json`)
**Method:** GET | **Total Tests:** 5

### ✅ POSITIVE Test Cases (3)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 24 | Get list of addresses - authenticated user | Fetch user's saved addresses | HTTP 200, addresses array |
| 25 | Get list of addresses - verify response structure | Validate array and object structure | Addresses array with objects |
| 26 | Get list of addresses - verify address fields | Check id, name, phone, city, pincode | All fields present in response |

### ❌ NEGATIVE Test Cases (2)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 27 | Get list of addresses without authentication | No auth header | HTTP 401 Unauthorized |
| 28 | Get list of addresses with invalid token | Use fake JWT | HTTP 401/403 Error |

---

## 📝 ADD/UPDATE ADDRESS API (`/api/mobile/addupdateaddress.json?lang=en`)
**Method:** POST | **Parameters:** lang | **Total Tests:** 13

### ✅ POSITIVE Test Cases (5)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 29 | Add new address with all required fields | Create complete address record | HTTP 200/201, addressId returned |
| 30 | Update existing address with valid address ID | Modify existing address | HTTP 200/201, success response |
| 31 | Add address with different language parameter | Test lang=en, hi, es | HTTP 200/201 for each language |
| 32 | Verify response contains all fields | Check addressId, success, message | All fields present |
| 33 | Add address - multiple language support | Test localization support | Works with different languages |

**Required Fields:**
- name, phone, email, addressLine1, city, state, pincode

### ❌ NEGATIVE Test Cases (8)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 34 | Add address without name field | Omit name | HTTP 400/422 or error |
| 35 | Add address without pincode field | Omit pincode | HTTP 400/422 or error |
| 36 | Add address with invalid email format | Use "invalid-email" | HTTP 400/422 or error |
| 37 | Add address with invalid phone format | Use "abc12345" | HTTP 400/422 or error |
| 38 | Add address with invalid pincode format | Use "ABC123" | HTTP 400/422 or error |
| 39 | Add address without authentication | No auth header | HTTP 401 Unauthorized |
| 40 | Add address with all empty fields | All fields = "" | HTTP 400/422 or error |
| 41 | Add address with missing required fields | Multiple fields missing | HTTP 400/422 or error |

---

## 🗑️ DELETE ADDRESS API (`/api/mobile/deleteaddress.json`)
**Method:** POST | **Request:** {addressId} | **Total Tests:** 7

### ✅ POSITIVE Test Cases (2)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 42 | Delete address with valid address ID | Remove address by ID | HTTP 200, deleted |
| 43 | Delete address - verify address is removed | Check address list after delete | Address not in list |

### ❌ NEGATIVE Test Cases (5)

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 44 | Delete address with invalid address ID | Use invalid-id-xyz-123 | HTTP 400/404 or error |
| 45 | Delete address without addressId | Missing ID field | HTTP 400/422 Bad Request |
| 46 | Delete address without authentication | No auth header | HTTP 401 Unauthorized |
| 47 | Delete same address twice | Delete, then try again | Second attempt fails |
| 48 | Delete address with SQL injection attempt | Use "1' OR '1'='1" | API safely handles injection |

---

## 🔄 INTEGRATION TEST
**Total Tests:** 1

| # | Test Name | Description | Expected Result |
|---|-----------|-------------|-----------------|
| 49 | Complete workflow: Add to cart, validate, manage addresses | Full user journey | All steps succeed |

**Flow:**
1. Get cart items
2. Validate cart with pincode
3. List addresses
4. Add new address
5. Verify address in list
6. Delete address

---

## 📊 Summary by Category

### By API Endpoint
- Cart Item List: 6 tests
- Validate Cart: 9 tests
- Remove from Cart: 8 tests
- List Address: 5 tests
- Add/Update Address: 13 tests
- Delete Address: 7 tests
- Integration: 1 test
- **Total: 49 tests**

### By Test Type
- **Positive:** 19 tests
- **Negative:** 30 tests
- **Integration:** 1 test

### By Error Code Tested
- HTTP 200 (OK): ✓
- HTTP 201 (Created): ✓
- HTTP 400 (Bad Request): ✓
- HTTP 401 (Unauthorized): ✓
- HTTP 403 (Forbidden): ✓
- HTTP 404 (Not Found): ✓
- HTTP 422 (Unprocessable): ✓

### By Validation Type
- ✓ Status Code validation
- ✓ Response structure validation
- ✓ Data type checking
- ✓ Field presence checking
- ✓ Authentication testing
- ✓ Parameter validation
- ✓ Format validation (email, phone, pincode)
- ✓ Security testing (SQL injection)
- ✓ Duplicate operation checking
- ✓ Cross-endpoint workflows

---

## 🎯 Test Coverage Matrix

| Feature | Covered | Test IDs |
|---------|---------|----------|
| Valid authentication | ✓ | 1-9, 24-26, 29-33, 42-43 |
| Invalid authentication | ✓ | 4-6, 14, 22, 27-28, 39, 46 |
| Valid parameters | ✓ | 1, 7-9, 16-17, 24-26, 29-33, 42-43 |
| Missing parameters | ✓ | 11-12, 20-21, 35, 45 |
| Invalid parameters | ✓ | 10, 13, 15, 18-19, 23, 36-38, 44 |
| Response validation | ✓ | 2-3, 8, 25-26, 32 |
| Data type validation | ✓ | 3, 8, 32 |
| Integration flow | ✓ | 49 |
| Error handling | ✓ | All negative tests |
| Security | ✓ | 48 (SQL injection) |

---

## 💡 Key Features

✅ **Comprehensive Coverage** - All APIs tested with positive and negative cases
✅ **Authentication** - Automatic login and token reuse
✅ **Data Management** - Dynamic ID capture and reuse across tests
✅ **Error Validation** - All error codes handled
✅ **Security Testing** - SQL injection and invalid token scenarios
✅ **Integration** - Complete workflow testing
✅ **Detailed Logging** - Console output for debugging
✅ **Response Validation** - Structure, fields, and data types checked

---

## 🚀 Execution Statistics

- **Total Test Cases:** 49
- **Positive Cases:** 19 (39%)
- **Negative Cases:** 30 (61%)
- **Expected Pass Rate:** ~95%+ (depends on API implementation)
- **Estimated Execution Time:** 3-5 minutes
- **Framework:** Playwright + TypeScript
- **Status:** ✅ Ready to Run

---

**Created:** April 15, 2026
**Last Updated:** April 15, 2026
**Version:** 1.0
