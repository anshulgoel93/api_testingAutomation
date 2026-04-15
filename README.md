# API Automation Framework - Playwright TypeScript

This is a comprehensive API Automation framework built with **Playwright** and **TypeScript** for testing a mobile login flow through three sequential API calls.

## Project Structure

```
ApiAutomation_2026/
├── src/
│   ├── config/
│   │   └── config.ts          # Configuration, endpoints, test data
│   ├── utils/
│   │   ├── apiClient.ts       # API client for HTTP requests
│   │   └── loginHelper.ts     # Login flow orchestration
│   └── tests/
│       └── loginFlow.spec.ts  # Test specifications
├── playwright.config.ts        # Playwright configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Project dependencies
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone or navigate to the project directory:
```bash
cd ApiAutomation_2026
```

2. Install dependencies:
```bash
npm install
```

## API Endpoints Being Tested

### 1. Validate Mobile Number
- **Endpoint:** `POST /api/mobile/validateMobile.json`
- **Request:** `{ mobileNumber: "4567845678" }`
- **Expected Status:** 200 OK
- **Next Step:** Pass status code (200) to OTP endpoint

### 2. Request OTP
- **Endpoint:** `POST /api/mobile/otp.json`
- **Request:** `{ mobileNumber: "4567845678", statusCode: 200 }`
- **Expected Status:** 200 OK
- **Next Step:** Pass status code (200) to Verify OTP endpoint

### 3. Verify OTP
- **Endpoint:** `POST /api/mobile/verifyotp.json`
- **Request:** `{ mobileNumber: "4567845678", otp: "9876", statusCode: 200 }`
- **Expected Status:** 200 OK
- **Result:** User logs in successfully

## Test Data

- **Mobile Number:** `4567845678`
- **OTP:** `9876`
- **Base URL:** `https://uat.lockthedeal.com/api/mobile`

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in UI mode (interactive)
```bash
npm run test:ui
```

### Run tests in headed mode (browser visible)
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run report
```

## Test Cases

### 1. Full Login Flow (`Should complete full login flow with valid mobile and OTP`)
- Executes all three API calls in sequence
- Validates status codes at each step
- Confirms successful login

### 2. Step 1 Only (`Step 1: Validate mobile number`)
- Tests mobile validation API in isolation
- Validates HTTP 200 response

### 3. Step 2 Only (`Step 2: Send OTP to validated mobile`)
- Tests OTP sending API
- Includes status code from Step 1
- Validates HTTP 200 response

### 4. Step 3 Only (`Step 3: Verify OTP and login`)
- Tests OTP verification API
- Includes status codes from previous steps
- Validates HTTP 200 response and login success

### 5. Full Workflow with Status Code Validation (`Full workflow with multiple status code validations`)
- Tests all three APIs with explicit status code chaining
- Logs status codes at each step
- Validates complete login flow

## Configuration

Edit `src/config/config.ts` to:
- Change API endpoints
- Update test data (mobile number, OTP)
- Modify timeouts and retry attempts
- Update base URL

## Key Features

✅ **Modular Design** - Separated concerns (config, API client, helpers, tests)
✅ **Type Safety** - Full TypeScript support with interfaces
✅ **Status Code Chaining** - Each API response feeds into the next request
✅ **Comprehensive Logging** - Detailed console output for debugging
✅ **Multiple Test Scenarios** - Individual and full-flow tests
✅ **Professional Reporting** - HTML, JSON, and JUnit reports
✅ **Error Handling** - Proper error messages and assertions

## Framework Components

### APIClient (`src/utils/apiClient.ts`)
Handles all HTTP requests with:
- Generic POST and GET methods
- Headers support
- Response parsing
- Error handling

### LoginHelper (`src/utils/loginHelper.ts`)
Orchestrates the login flow with:
- `validateMobileNumber()` - Step 1
- `sendOTP()` - Step 2  
- `verifyOTP()` - Step 3
- `performCompleteLogin()` - Full flow

### Test Suite (`src/tests/loginFlow.spec.ts`)
Includes 5 comprehensive test cases covering:
- Individual API validations
- Full login workflow
- Status code chaining
- Response assertions

## Extending the Framework

### Add New Tests
Create new test files in `src/tests/` following the same pattern:

```typescript
test('New test case', async ({ request }) => {
  const apiClient = new APIClient(request);
  // Your test code here
});
```

### Add New API Endpoints
Update `src/config/config.ts`:

```typescript
API_ENDPOINTS: {
  NEW_ENDPOINT: '/newEndpoint.json',
},
```

### Modify Test Data
Update `src/config/config.ts`:

```typescript
TEST_DATA: {
  MOBILE_NUMBER: 'your_number',
  OTP: 'your_otp',
},
```

## Troubleshooting

### Issue: Tests fail with connection error
- Verify the base URL is correct
- Check your internet connection
- Ensure the UAT server is accessible

### Issue: Tests timeout
- Increase timeout in `src/config/config.ts`
- Check network latency

### Issue: OTP validation fails
- Verify the OTP value in `src/config/config.ts`
- Check if status codes are being passed correctly

## Dependencies

- **@playwright/test** - Testing framework for APIs
- **typescript** - TypeScript compiler
- **ts-node** - TypeScript execution
- **@types/node** - Node.js type definitions

## Reports

After running tests, check:
- **HTML Report:** `playwright-report/index.html`
- **JSON Results:** `test-results/results.json`
- **JUnit XML:** `test-results/junit.xml`

## License

ISC
