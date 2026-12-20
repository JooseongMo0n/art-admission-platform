/**
 * Toss Payments API 유틸리티
 * https://docs.tosspayments.com/reference
 */
const axios = require('axios');

const TOSS_API_BASE_URL = 'https://api.tosspayments.com/v1';
const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY;

// Base64 인코딩 (Secret Key)
const getAuthHeader = () => {
  return `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`;
};

/**
 * 결제 승인 요청
 * @param {Object} params
 * @param {string} params.paymentKey - 토스 결제 키
 * @param {string} params.orderId - 주문 번호
 * @param {number} params.amount - 결제 금액
 */
async function confirmPayment({ paymentKey, orderId, amount }) {
  try {
    const response = await axios.post(
      `${TOSS_API_BASE_URL}/payments/confirm`,
      {
        paymentKey,
        orderId,
        amount,
      },
      {
        headers: {
          Authorization: getAuthHeader(),
          'Content-Type': 'application/json',
        },
      }
    );

    console.log(`[TossPayments] Payment confirmed: ${paymentKey}`);

    return response.data;
  } catch (error) {
    console.error('[TossPayments] Confirm error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || '결제 승인 중 오류가 발생했습니다.');
  }
}

/**
 * 결제 취소 (환불)
 * @param {Object} params
 * @param {string} params.paymentKey - 토스 결제 키
 * @param {string} params.cancelReason - 취소 사유
 * @param {number} [params.cancelAmount] - 취소 금액 (부분 취소 시)
 */
async function cancelPayment({ paymentKey, cancelReason, cancelAmount }) {
  try {
    const body = { cancelReason };
    if (cancelAmount) {
      body.cancelAmount = cancelAmount;
    }

    const response = await axios.post(
      `${TOSS_API_BASE_URL}/payments/${paymentKey}/cancel`,
      body,
      {
        headers: {
          Authorization: getAuthHeader(),
          'Content-Type': 'application/json',
        },
      }
    );

    console.log(`[TossPayments] Payment cancelled: ${paymentKey}`);

    return response.data;
  } catch (error) {
    console.error('[TossPayments] Cancel error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || '결제 취소 중 오류가 발생했습니다.');
  }
}

/**
 * 결제 조회
 * @param {string} paymentKey - 토스 결제 키
 */
async function getPayment(paymentKey) {
  try {
    const response = await axios.get(
      `${TOSS_API_BASE_URL}/payments/${paymentKey}`,
      {
        headers: {
          Authorization: getAuthHeader(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('[TossPayments] Get payment error:', error.response?.data || error.message);
    throw new Error('결제 정보 조회 중 오류가 발생했습니다.');
  }
}

/**
 * 주문 번호로 결제 조회
 * @param {string} orderId - 주문 번호
 */
async function getPaymentByOrderId(orderId) {
  try {
    const response = await axios.get(
      `${TOSS_API_BASE_URL}/payments/orders/${orderId}`,
      {
        headers: {
          Authorization: getAuthHeader(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('[TossPayments] Get payment by orderId error:', error.response?.data || error.message);
    throw new Error('결제 정보 조회 중 오류가 발생했습니다.');
  }
}

module.exports = {
  confirmPayment,
  cancelPayment,
  getPayment,
  getPaymentByOrderId,
};
