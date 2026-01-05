/**
 * Pre-arrival notification service
 * Sends assessment data to receiving hospitals before patient arrival
 */

/**
 * Send pre-arrival notification to receiving hospital
 * @param {Object} params - Notification parameters
 * @returns {Promise<Object>} Notification result
 */
async function sendPreArrivalNotification({ caseId, assessment, destination, eta }) {
  // In production, this would integrate with hospital notification systems
  // For MVP, we simulate the notification
  
  const notificationData = {
    caseId,
    timestamp: new Date().toISOString(),
    destination: destination.name || destination,
    eta: eta || 'Unknown',
    assessment: {
      fastResults: {
        facialDroop: assessment.facialDroop || false,
        armWeakness: assessment.armWeakness || false,
        speechDifficulty: assessment.speechDifficulty || false
      },
      lastKnownWell: assessment.lastKnownWell,
      strokeLikelihood: assessment.strokeLikelihood,
      strokeSuspected: assessment.strokeSuspected,
      lvoSuspicion: assessment.lvoSuspicion
    },
    patientInfo: {
      approximateAge: assessment.approximateAge,
      sex: assessment.sex
    }
  };
  
  // Simulate async notification (would be HTTP request to hospital system)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        notificationId: `NOTIF-${Date.now()}`,
        sentTo: destination.name || destination,
        sentAt: new Date().toISOString(),
        data: notificationData
      });
    }, 500);
  });
}

/**
 * Queue notification for retry if network is unavailable
 * @param {Object} notificationData - Notification data to queue
 */
function queueNotification(notificationData) {
  // In production, this would use a persistent queue (Redis, database, etc.)
  // For MVP, we'll use in-memory queue
  if (!global.notificationQueue) {
    global.notificationQueue = [];
  }
  
  global.notificationQueue.push({
    ...notificationData,
    queuedAt: new Date().toISOString(),
    retryCount: 0
  });
}

/**
 * Process queued notifications when connectivity is restored
 */
async function processQueuedNotifications() {
  if (!global.notificationQueue || global.notificationQueue.length === 0) {
    return;
  }
  
  const notifications = [...global.notificationQueue];
  global.notificationQueue = [];
  
  const results = [];
  for (const notification of notifications) {
    try {
      const result = await sendPreArrivalNotification(notification);
      results.push({ success: true, result });
    } catch (error) {
      // Re-queue if still failing (with retry limit)
      if (notification.retryCount < 3) {
        notification.retryCount++;
        global.notificationQueue.push(notification);
      }
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
}

module.exports = {
  sendPreArrivalNotification,
  queueNotification,
  processQueuedNotifications
};

