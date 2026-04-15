/**
 * Configuration for API Automation Framework
 */

export const CONFIG = {
  BASE_URL: 'https://uat.lockthedeal.com/api/mobile',
  API_ENDPOINTS: {
    VALIDATE_MOBILE: '/validateMobile.json',
    OTP: '/otp.json',
    VERIFY_OTP: '/verifyotp.json',
    VIEW_OFFERS: '/viewoffers.json',
    ADD_TO_CART: '/addtocart.json',
    CART_ITEM_LIST: '/cartitemlist.json',
    VALIDATE_CART: '/validatecart.json',
    REMOVE_FROM_CART: '/removefromcart.json',
    LIST_ADDRESS: '/listaddress.json',
    ADD_UPDATE_ADDRESS: '/addupdateaddress.json',
    DELETE_ADDRESS: '/deleteaddress.json',
    EXPRESS_CHECKOUT: '/expresscheckout.json',
    UPDATE_QUANTITY: '/updatequantity.json',
    PAY_VIA_COD: '/payviacod.json',
  },

  TEST_DATA:
  {
    MOBILE_NUMBER: '4567845678',
    INVALID_MOBILE_NUMBER: '12345',
    OTP: '9876',
    Invalid_OTP: '0000',
    PRODUCT_ID: '5874ca75e4b04de6f667f2f4',
    PIN_CODE: '122108',
    INVALID_PIN_CODE: '000000',
    PINCODE_FOR_VALIDATION: '226004',
    LANGUAGE: 'en',
    PAYMENT_METHOD: 'UPI',
    COUPON_CODE: 'WELCOME10',
    ORDER_NOTES: 'Please deliver between 9 AM - 5 PM',
  },

  TIMEOUTS: {
    API_TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
  },
};

export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};
