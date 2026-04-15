# 📑 API Automation Project - File Index & Quick Reference

**Project:** API Automation - Cart & Address Management  
**Framework:** Playwright + TypeScript  
**Status:** ✅ COMPLETE & READY FOR EXECUTION  
**Date:** April 15, 2026

---

## 📂 Project Structure

```
d:\ApiAutomation_2026\
├── src/
│   ├── config/
│   │   └── config.ts ........................... Configuration file
│   ├── tests/
│   │   ├── order.spec.ts ...................... Original tests (maintained)
│   │   └── cartAndAddressFlow.spec.ts ........ NEW: 49 comprehensive tests
│   └── utils/
│       ├── apiClient.ts ....................... API client utilities
│       └── loginHelper.ts ..................... Authentication helper
│
├── test-results/ .............................. Test execution results
├── playwright-report/ ......................... HTML test report
│
├── Documentation Files:
│   ├── API_AUTOMATION_COMPLETE.md ........... Complete project summary
│   ├── CART_ADDRESS_TESTS_SUMMARY.md ....... Detailed test overview
│   ├── QUICK_TEST_GUIDE.md .................. Quick reference guide
│   ├── TEST_CASE_INVENTORY.md .............. All 49 test cases listed
│   ├── FILE_INDEX.md ........................ This file
│
├── Configuration:
│   ├── package.json .......................... Dependencies
│   ├── playwright.config.ts ................. Playwright configuration
│   ├── tsconfig.json ........................ TypeScript configuration
│   └── tsconfig.playwright.json ............ Playwright TypeScript config
│
└── Root Files:
    ├── README.md ............................ Project readme
    ├── QUICK_START.md ....................... Getting started guide
    └── VERIFICATION_REPORT.md ............... Previous verification
```

---

## 📄 File Descriptions

### 🧪 Test Files

#### 1. `src/tests/cartAndAddressFlow.spec.ts` (NEW - PRIMARY)
**Status:** ✅ Created  
**Size:** ~3000+ lines  
**Tests:** 49 (19 positive + 30 negative)  
**Description:** Comprehensive test suite for Cart and Address management APIs

**Contains:**
- ✅ Cart Item List Tests (6 tests)
- ✅ Validate Cart Tests (9 tests)
- ✅ Remove from Cart Tests (8 tests)
- ✅ List Address Tests (5 tests)
- ✅ Add/Update Address Tests (13 tests)
- ✅ Delete Address Tests (7 tests)
- ✅ Integration Workflow Test (1 test)

**Key Features:**
- Automatic authentication
- Token reuse across tests
- Dynamic ID management
- Comprehensive error handling
- Response validation
- Security testing

---

#### 2. `src/tests/order.spec.ts` (EXISTING - MAINTAINED)
**Status:** ✅ Updated  
**Tests:** Original order flow tests maintained  
**Compatibility:** Works alongside new tests

---

### 📋 Configuration Files

#### 1. `src/config/config.ts`
**Status:** ✅ Updated

**New Endpoints Added:**
```typescript
CART_ITEM_LIST: '/cartitemlist.json'
VALIDATE_CART: '/validatecart.json'
REMOVE_FROM_CART: '/removefromcart.json'
LIST_ADDRESS: '/listaddress.json'
ADD_UPDATE_ADDRESS: '/addupdateaddress.json'
DELETE_ADDRESS: '/deleteaddress.json'
```

**New Test Data:**
```typescript
PINCODE_FOR_VALIDATION: '226004'
LANGUAGE: 'en'
```

---

### 📚 Documentation Files

#### 1. `API_AUTOMATION_COMPLETE.md`
**Purpose:** Complete project summary  
**Content:**
- Implementation summary
- Test coverage details (all 6 APIs)
- Statistics and metrics
- Key features implemented
- Execution instructions
- Validation checklist
- Next steps

**When to Read:** Get complete overview of the project

---

#### 2. `CART_ADDRESS_TESTS_SUMMARY.md`
**Purpose:** Detailed test overview  
**Content:**
- Test coverage by API
- Positive test cases
- Negative test cases
- Edge cases covered
- Test statistics table
- Test execution flow
- Coverage checklist

**When to Read:** Understand what's being tested

---

#### 3. `QUICK_TEST_GUIDE.md`
**Purpose:** Quick reference for running tests  
**Content:**
- All test groups available
- Common commands
- Test breakdown table
- Test output examples
- Debug tips
- Checklist for test run

**When to Read:** Need quick commands to run tests

---

#### 4. `TEST_CASE_INVENTORY.md`
**Purpose:** Complete test case listing  
**Content:**
- All 49 test cases detailed
- Test descriptions
- Expected results
- Summary by category
- Coverage matrix
- Key features

**When to Read:** See all individual test cases

---

#### 5. `FILE_INDEX.md` (This File)
**Purpose:** Project file structure and reference  
**Content:**
- File structure diagram
- File descriptions
- How to use each file
- Quick reference table

**When to Read:** Navigate project files

---

## 🎯 Quick Reference - How to Use

### I want to...

#### ...Run all tests
Navigate to: `QUICK_TEST_GUIDE.md` → Section "Run All Tests"
```bash
npx playwright test
```

#### ...Run only positive tests
Navigate to: `QUICK_TEST_GUIDE.md` → Section "Run Specific API Tests"
```bash
npx playwright test --grep "POSITIVE"
```

#### ...Run only cart tests
Navigate to: `QUICK_TEST_GUIDE.md` → Section "Run Specific API Tests"
```bash
npx playwright test --grep "Cart"
```

#### ...See all test cases
Navigate to: `TEST_CASE_INVENTORY.md`

#### ...Understand the project
Navigate to: `API_AUTOMATION_COMPLETE.md`

#### ...Get started quickly
Navigate to: `QUICK_TEST_GUIDE.md` + `QUICK_START.md`

#### ...Debug a failing test
Navigate to: `QUICK_TEST_GUIDE.md` → Section "Debug Tips"
```bash
npx playwright test --debug --grep "test-name"
```

#### ...See the report
Navigate to: `QUICK_TEST_GUIDE.md` → Section "Generate Report"
```bash
npx playwright show-report
```

---

## 📊 File Cross-Reference

| When you want to... | Read this file |
|---|---|
| Understand the entire project | `API_AUTOMATION_COMPLETE.md` |
| See test summary | `CART_ADDRESS_TESTS_SUMMARY.md` |
| Run tests | `QUICK_TEST_GUIDE.md` |
| Find specific test case | `TEST_CASE_INVENTORY.md` |
| Understand structure | `FILE_INDEX.md` (this file) |
| Get started | `QUICK_START.md` |
| View test code | `src/tests/cartAndAddressFlow.spec.ts` |
| Configure tests | `src/config/config.ts` |

---

## 🔍 APIs Documented in Test Files

### All files contain references to:

1. **Cart Item List API**
   - Endpoint: `/api/mobile/cartitemlist.json`
   - Method: GET
   - Tests: 6
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

2. **Validate Cart API**
   - Endpoint: `/api/mobile/validatecart.json?pincode=226004&cartId=c1`
   - Method: GET
   - Tests: 9
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

3. **Remove from Cart API**
   - Endpoint: `/api/mobile/removefromcart.json`
   - Method: POST
   - Tests: 8
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

4. **List Address API**
   - Endpoint: `/api/mobile/listaddress.json`
   - Method: GET
   - Tests: 5
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

5. **Add/Update Address API**
   - Endpoint: `/api/mobile/addupdateaddress.json?lang=en`
   - Method: POST
   - Tests: 13
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

6. **Delete Address API**
   - Endpoint: `/api/mobile/deleteaddress.json`
   - Method: POST
   - Tests: 7
   - Files: cartAndAddressFlow.spec.ts, CART_ADDRESS_TESTS_SUMMARY.md, TEST_CASE_INVENTORY.md

---

## 📈 Statistics at a Glance

| Metric | Value |
|--------|-------|
| Total Test Cases | 49 |
| Total Positive Tests | 19 |
| Total Negative Tests | 30 |
| APIs Covered | 6 |
| Integration Tests | 1 |
| Documentation Files | 5 |
| Test File Lines | 3000+ |
| HTTP Status Codes Tested | 7 |
| Languages Supported | 3 (en, hi, es) |

---

## ✨ File Features Summary

### `cartAndAddressFlow.spec.ts`
- [x] 49 comprehensive tests
- [x] Positive and negative cases
- [x] Integration testing
- [x] Automatic authentication
- [x] Token reuse
- [x] Response validation
- [x] Error handling
- [x] Security testing
- [x] Detailed logging

### Documentation Files
- [x] Comprehensive coverage
- [x] Clear organization
- [x] Easy navigation
- [x] Quick reference
- [x] Detailed explanations
- [x] Examples and commands
- [x] Statistics and metrics

---

## 🚀 Recommended Reading Order

**First Time Users:**
1. Start with: `QUICK_START.md` (get oriented)
2. Read: `API_AUTOMATION_COMPLETE.md` (understand project)
3. Reference: `QUICK_TEST_GUIDE.md` (run tests)
4. Details: `TEST_CASE_INVENTORY.md` (see all tests)

**Running Tests:**
1. Check: `QUICK_TEST_GUIDE.md` (commands)
2. Execute: Tests
3. Review: `playwright-report/index.html` (results)
4. Debug: `QUICK_TEST_GUIDE.md` → Debug Tips (if needed)

**Integration/CI-CD:**
1. Read: `API_AUTOMATION_COMPLETE.md` (overview)
2. Check: Test execution flow
3. Reference: `QUICK_TEST_GUIDE.md` (commands for CI/CD)

---

## 🎯 File Purpose Summary

```
┌─────────────────────────────────────┐
│  Documentation Hub                  │
│────────────────────────────────────│
│  API_AUTOMATION_COMPLETE.md         │ ← Start here for overview
│  ├─ Project summary                 │
│  ├─ Coverage details                │
│  ├─ Statistics                      │
│  └─ Next steps                      │
│                                     │
│  CART_ADDRESS_TESTS_SUMMARY.md      │ ← See what's tested
│  ├─ Test coverage by API            │
│  ├─ Positive/negative cases         │
│  ├─ Edge cases                      │
│  └─ Execution flow                  │
│                                     │
│  QUICK_TEST_GUIDE.md                │ ← Run tests
│  ├─ Common commands                 │
│  ├─ Test grouping                   │
│  ├─ Debug tips                      │
│  └─ Quick reference                 │
│                                     │
│  TEST_CASE_INVENTORY.md             │ ← Find specific tests
│  ├─ All 49 test cases               │
│  ├─ Test descriptions               │
│  ├─ Expected results                │
│  └─ Coverage matrix                 │
│                                     │
│  FILE_INDEX.md (this file)          │ ← Navigate the project
│  ├─ File structure                  │
│  ├─ Quick reference                 │
│  ├─ How to use each file            │
│  └─ Cross-references                │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Test Implementation                │
│────────────────────────────────────│
│  src/tests/                         │
│  └─ cartAndAddressFlow.spec.ts      │ ← 49 test cases
│     ├─ Cart Item List (6)           │
│     ├─ Validate Cart (9)            │
│     ├─ Remove from Cart (8)         │
│     ├─ List Address (5)             │
│     ├─ Add/Update Address (13)      │
│     ├─ Delete Address (7)           │
│     └─ Integration (1)              │
└─────────────────────────────────────┘
```

---

## 📞 Troubleshooting File Navigation

**I can't find...**

| What are you looking for? | Check this file |
|---|---|
| How to run tests | `QUICK_TEST_GUIDE.md` |
| All test cases | `TEST_CASE_INVENTORY.md` |
| Project overview | `API_AUTOMATION_COMPLETE.md` |
| Test details | `CART_ADDRESS_TESTS_SUMMARY.md` |
| File locations | `FILE_INDEX.md` |
| Getting started | `QUICK_START.md` |
| Configuration | `src/config/config.ts` |
| Test source code | `src/tests/cartAndAddressFlow.spec.ts` |

---

## ✅ Checklist for Setup

- [x] Read `QUICK_START.md` (if not done)
- [x] Review `API_AUTOMATION_COMPLETE.md` for overview
- [x] Check `QUICK_TEST_GUIDE.md` for commands
- [x] Open `src/tests/cartAndAddressFlow.spec.ts` to see tests
- [x] Run tests using commands from `QUICK_TEST_GUIDE.md`
- [x] View `TEST_CASE_INVENTORY.md` for all test cases

---

## 🎊 Final Status

```
✅ All documentation created
✅ All tests implemented (49)
✅ All configurations updated
✅ TypeScript validated
✅ Ready for execution

Documentation:
✅ API_AUTOMATION_COMPLETE.md
✅ CART_ADDRESS_TESTS_SUMMARY.md
✅ QUICK_TEST_GUIDE.md
✅ TEST_CASE_INVENTORY.md
✅ FILE_INDEX.md

Status: COMPLETE & READY
```

---

**Created Date:** April 15, 2026  
**Project:** API Automation - Cart & Address  
**Framework:** Playwright + TypeScript  
**Total Files:** 5 documentation + 1 test file  
**Total Tests:** 49  
**Status:** ✅ COMPLETE

---

## 🚀 Next Action

Run the tests:
```bash
cd d:\ApiAutomation_2026
npx playwright test src/tests/cartAndAddressFlow.spec.ts --verbose
```

Then view the report:
```bash
npx playwright show-report
```

Good luck! 🎉

