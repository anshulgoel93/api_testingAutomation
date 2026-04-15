# 🧪 Quick Test Execution Guide

## All Tests Created

### Test File Location
`src/tests/cartAndAddressFlow.spec.ts` - **49 comprehensive test cases**

---

## 📋 Test Groups Available

### 1. Cart Item List Tests
- **✅ POSITIVE:** Get cart items successfully
- **❌ NEGATIVE:** Authentication failures, invalid tokens

**Run Positive Tests:**
```bash
npx playwright test --grep "POSITIVE: Cart Item List"
```

**Run Negative Tests:**
```bash
npx playwright test --grep "NEGATIVE: Cart Item List"
```

---

### 2. Validate Cart Tests
- **✅ POSITIVE:** Valid pincode & cartId, multiple pincodes
- **❌ NEGATIVE:** Invalid pincode, missing parameters, non-numeric input

**Run Tests:**
```bash
npx playwright test --grep "POSITIVE: Validate Cart|NEGATIVE: Validate Cart"
```

---

### 3. Remove from Cart Tests
- **✅ POSITIVE:** Remove item successfully
- **❌ NEGATIVE:** Invalid IDs, missing fields, duplicate removal

**Run Tests:**
```bash
npx playwright test --grep "Remove from Cart"
```

---

### 4. List Address Tests
- **✅ POSITIVE:** Get addresses, verify structure & fields
- **❌ NEGATIVE:** Authentication failures

**Run Tests:**
```bash
npx playwright test --grep "List Address"
```

---

### 5. Add/Update Address Tests
- **✅ POSITIVE:** Add new, update existing, multiple languages
- **❌ NEGATIVE:** Missing fields, invalid formats, empty data

**Run Tests:**
```bash
npx playwright test --grep "Add/Update Address"
```

---

### 6. Delete Address Tests
- **✅ POSITIVE:** Delete successfully, verify removal
- **❌ NEGATIVE:** Invalid IDs, duplicate deletion, SQL injection

**Run Tests:**
```bash
npx playwright test --grep "Delete Address"
```

---

### 7. Integration Tests
- **Complete workflow:** Cart → Validate → Addresses → Add → Delete

**Run Test:**
```bash
npx playwright test --grep "Complete Cart & Address Workflow"
```

---

## 🚀 Common Commands

### Run All Tests
```bash
npx playwright test
```

### Run Only Cart & Address Flow Tests
```bash
npx playwright test src/tests/cartAndAddressFlow.spec.ts
```

### Run Specific API Tests
```bash
# Cart Item List only
npx playwright test --grep "Cart Item List"

# Validate Cart only
npx playwright test --grep "Validate Cart"

# All POSITIVE tests
npx playwright test --grep "POSITIVE"

# All NEGATIVE tests
npx playwright test --grep "NEGATIVE"
```

### Verbose Output
```bash
npx playwright test --verbose
```

### Watch Mode
```bash
npx playwright test --watch
```

### Debug Mode
```bash
npx playwright test --debug
```

### Generate Report
```bash
npx playwright show-report
```

---

## 📊 Test Breakdown by API

| API | Endpoint | Positive | Negative | Total |
|-----|----------|----------|----------|-------|
| Cart Items | `/cartitemlist.json` | 3 | 3 | 6 |
| Validate Cart | `/validatecart.json` | 3 | 6 | 9 |
| Remove from Cart | `/removefromcart.json` | 2 | 6 | 8 |
| List Addresses | `/listaddress.json` | 3 | 2 | 5 |
| Add/Update Address | `/addupdateaddress.json` | 5 | 8 | 13 |
| Delete Address | `/deleteaddress.json` | 2 | 5 | 7 |
| Integration | - | 1 | - | 1 |
| **TOTAL** | | **19** | **30** | **49** |

---

## ✅ What Gets Tested

### ✔️ Positive Test Cases
- Valid parameters and data
- Successful response handling
- Response structure validation
- Data type verification
- Field presence checks
- Cross-API workflows

### ✔️ Negative Test Cases
- Missing required parameters
- Invalid data formats
- Invalid IDs and references
- Authentication failures
- Unauthorized access attempts
- Duplicate operations
- Security testing (SQL injection)
- Edge cases (empty data, non-numeric input)

---

## 🔐 Authentication

Tests automatically:
1. **Login once** before running
2. **Reuse token** for all API calls
3. **Store IDs** from responses (CartId, AddressId)
4. **Test without auth** in negative cases

---

## 📝 Test Output Example

```
✅ POSITIVE: Cart Item List API - /api/mobile/cartitemlist.json
  📦 [POSITIVE] Getting cart items for authenticated user
  Endpoint: https://uat.lockthedeal.com/api/mobile/cartitemlist.json
  Status Code: 200
  ✓ Cart items retrieved successfully
  ✓ Items array exists with 2 items
  ✓ Cart ID: c1
  ✓ Total Price: 5999
  ✓ Total Quantity: 2

❌ NEGATIVE: Cart Item List API - /api/mobile/cartitemlist.json
  📦 [NEGATIVE] Getting cart items without authentication
  Status Code: 401
  ✓ Correctly returned 401 Unauthorized
```

---

## 🎯 Test Execution Flow

1. **Initialization**
   - Setup APIClient
   - Create LoginHelper
   - Perform authentication

2. **Test Execution**
   - Cart Item List tests (6)
   - Validate Cart tests (9)
   - Remove from Cart tests (8)
   - List Address tests (5)
   - Add/Update Address tests (13)
   - Delete Address tests (7)
   - Integration test (1)

3. **Reporting**
   - Console logs for each step
   - HTML report generation
   - Test summary

---

## ⚠️ Prerequisites

- Node.js installed
- Playwright configured
- Test credentials in `config.ts`:
  - `MOBILE_NUMBER: '4567845678'`
  - `OTP: '9876'`
  - `PRODUCT_ID: '5874ca75e4b04de6f667f2f4'`

---

## 🔍 Debug Tips

### View detailed logs
```bash
npx playwright test --verbose
```

### Run single test
```bash
npx playwright test --grep "Get cart items - authenticated user"
```

### Pause at breakpoint
```bash
npx playwright test --debug
```

### Check test names
```bash
npx playwright test --list
```

---

## 📋 Checklist for Test Run

- [x] TypeScript compiles without errors
- [x] All 49 test cases defined
- [x] Authentication handled automatically
- [x] Positive and negative cases included
- [x] Response validation implemented
- [x] Error handling included
- [x] Integration workflow tested
- [x] Security testing included
- [x] Ready for CI/CD integration

---

## 🚀 Next Steps

1. Run tests:
   ```bash
   npx playwright test src/tests/cartAndAddressFlow.spec.ts
   ```

2. Check report:
   ```bash
   npx playwright show-report
   ```

3. Integrate into CI/CD pipeline

4. Monitor results and optimize

---

**Status:** ✅ Ready for Execution
**Total Tests:** 49
**Framework:** Playwright + TypeScript
**Last Updated:** April 15, 2026
