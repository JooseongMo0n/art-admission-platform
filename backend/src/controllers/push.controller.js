/**
 * 웹 푸시 컨트롤러
 */

const webPushService = require('../services/webPush.service');

/**
 * VAPID 공개키 조회
 * GET /api/v1/push/vapid-public-key
 */
async function getVapidPublicKey(req, res) {
  try {
    const publicKey = webPushService.getVapidPublicKey();

    if (!publicKey) {
      return res.status(503).json({
        success: false,
        message: '푸시 알림 서비스가 설정되지 않았습니다.'
      });
    }

    res.json({
      success: true,
      data: { publicKey }
    });
  } catch (error) {
    console.error('[Push] VAPID 키 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.'
    });
  }
}

/**
 * 푸시 구독 등록
 * POST /api/v1/push/subscribe
 */
async function subscribe(req, res) {
  try {
    const userId = req.user.userId;
    const { subscription } = req.body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 구독 정보입니다.'
      });
    }

    const userAgent = req.headers['user-agent'] || null;

    await webPushService.saveSubscription(userId, subscription, userAgent);

    res.json({
      success: true,
      message: '푸시 알림 구독이 등록되었습니다.'
    });
  } catch (error) {
    console.error('[Push] 구독 등록 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.'
    });
  }
}

/**
 * 푸시 구독 해제
 * POST /api/v1/push/unsubscribe
 */
async function unsubscribe(req, res) {
  try {
    const userId = req.user.userId;
    const { endpoint } = req.body;

    if (!endpoint) {
      return res.status(400).json({
        success: false,
        message: 'endpoint가 필요합니다.'
      });
    }

    await webPushService.removeSubscription(userId, endpoint);

    res.json({
      success: true,
      message: '푸시 알림 구독이 해제되었습니다.'
    });
  } catch (error) {
    console.error('[Push] 구독 해제 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.'
    });
  }
}

/**
 * 모든 푸시 구독 해제
 * DELETE /api/v1/push/subscriptions
 */
async function unsubscribeAll(req, res) {
  try {
    const userId = req.user.userId;

    await webPushService.removeAllSubscriptions(userId);

    res.json({
      success: true,
      message: '모든 푸시 알림 구독이 해제되었습니다.'
    });
  } catch (error) {
    console.error('[Push] 전체 구독 해제 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.'
    });
  }
}

/**
 * 테스트 푸시 전송 (개발용)
 * POST /api/v1/push/test
 */
async function sendTestPush(req, res) {
  try {
    const userId = req.user.userId;

    const result = await webPushService.sendPushToUser(userId, {
      title: '테스트 알림',
      body: '푸시 알림이 정상적으로 작동합니다!',
      icon: '/icons/icon-192x192.png',
      url: '/'
    });

    res.json({
      success: true,
      message: '테스트 푸시를 전송했습니다.',
      data: result
    });
  } catch (error) {
    console.error('[Push] 테스트 전송 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.'
    });
  }
}

module.exports = {
  getVapidPublicKey,
  subscribe,
  unsubscribe,
  unsubscribeAll,
  sendTestPush
};
