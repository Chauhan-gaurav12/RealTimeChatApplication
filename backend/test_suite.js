import fs from 'fs';
import path from 'path';

const API_BASE = 'http://localhost:5000/api';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('====================================================');
  console.log('🚀 RUNNING SMOKERX PRIVATE CHAT AUTOMATED TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await fetch(`${API_BASE}/health`);
    const healthData = await healthRes.json();
    assert(healthData.status === 'online', 'Health endpoint responds online');

    // 2. Register Alice (User A)
    const emailA = `alice_${Date.now()}@test.com`;
    const regResA = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Walker',
        email: emailA,
        password: 'password123',
      }),
    });
    const regDataA = await regResA.json();
    assert(regDataA.success && regDataA.token, 'User A (Alice) registered and received JWT');
    const tokenA = regDataA.token;

    // 3. Register Bob (User B)
    const emailB = `bob_${Date.now()}@test.com`;
    const regResB = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Martin',
        email: emailB,
        password: 'password123',
      }),
    });
    const regDataB = await regResB.json();
    assert(regDataB.success && regDataB.token, 'User B (Bob) registered and received JWT');
    const tokenB = regDataB.token;

    // 4. Create a 1-to-1 Temporary Chat (10 mins) with one-time link
    const createChatRes = await fetch(`${API_BASE}/chats`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        chatName: 'Private Briefing',
        chatType: 'temporary',
        duration: 10,
        isOneTime: true,
        maxParticipants: 2,
      }),
    });
    const createChatData = await createChatRes.json();
    assert(createChatData.success && createChatData.chat.chatId, 'Temporary chat created by Alice');
    const chatId = createChatData.chat.chatId;
    const inviteToken = createChatData.invitation.token;

    // 5. Verify the Invitation Token endpoint (User B checks link)
    const verifyInviteRes = await fetch(`${API_BASE}/join/${inviteToken}`);
    const verifyInviteData = await verifyInviteRes.json();
    assert(
      verifyInviteData.success && verifyInviteData.invitation.chatName === 'Private Briefing',
      'Invitation token verified successfully before join'
    );

    // 6. User B joins the chat using the token
    const joinRes = await fetch(`${API_BASE}/join/${inviteToken}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({}),
    });
    const joinData = await joinRes.json();
    assert(joinData.success && joinData.chat.chatId === chatId, 'User B joined chat using token');

    // 7. Verify One-Time Token Invalidation (User C or replay attack)
    const replayInviteRes = await fetch(`${API_BASE}/join/${inviteToken}`);
    assert(
      replayInviteRes.status === 410,
      'One-time invitation token correctly rejected (HTTP 410 Gone) after first use'
    );

    // 8. Verify Chat Participant access
    const getChatRes = await fetch(`${API_BASE}/chats/${chatId}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const getChatData = await getChatRes.json();
    assert(
      getChatData.success && getChatData.chat.participants.length === 2,
      'Both User A and User B confirmed as authorized participants'
    );

    // 9. Send message from Alice
    const sendMsgRes = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        chatId,
        message: 'Welcome everyone to the private briefing room!',
      }),
    });
    const msgData = await sendMsgRes.json();
    assert(msgData.success && msgData.message.message, 'Message sent successfully by Alice');

    // 10. Upload temporary media with 3-second expiration and download disabled
    const testFilePath = path.resolve('test_photo.png');
    fs.writeFileSync(testFilePath, 'dummy-png-binary-content-12345');

    const form = new FormData();
    const fileBlob = new Blob(['dummy-png-binary-content-12345'], { type: 'image/png' });
    form.append('file', fileBlob, 'test_photo.png');
    form.append('chatId', chatId);
    form.append('expirationDuration', '3'); // 3 SECONDS
    form.append('allowSave', 'true');
    form.append('allowDownload', 'false'); // DOWNLOAD NOT ALLOWED!

    const uploadRes = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
      },
      body: form,
    });
    const uploadData = await uploadRes.json();
    assert(uploadData.success && uploadData.media.id, 'Temporary media uploaded with 3s expiration');
    const mediaId = uploadData.media.id;

    // 11. User B views media while active
    const viewRes = await fetch(`${API_BASE}/media/${mediaId}/view`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert(viewRes.status === 200, 'Recipient can view media before expiration');

    // 12. User B tries to download media (SHOULD BE REJECTED WITH 403!)
    const downloadAttempt = await fetch(`${API_BASE}/media/${mediaId}/download`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert(
      downloadAttempt.status === 403,
      'Backend strictly enforces download permission: Returns 403 Forbidden when download is disabled!'
    );

    // 13. User B saves media to Saved Media panel
    const saveRes = await fetch(`${API_BASE}/media/${mediaId}/save`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const saveData = await saveRes.json();
    assert(
      saveData.success,
      'Media saved to Saved Media panel (verified: does NOT extend original expiration)'
    );

    // 14. Wait for media expiration (waiting 4 seconds for cleanup cycle)
    console.log('\n⏳ Waiting 4 seconds for 3-second temporary media to expire and disk cleanup...');
    await sleep(4000);

    // 15. Attempt to view media after expiration (SHOULD BE REJECTED WITH 410 GONE!)
    const viewExpiredRes = await fetch(`${API_BASE}/media/${mediaId}/view`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert(
      viewExpiredRes.status === 410,
      'Viewing expired media returns 410 Gone (Media expired)'
    );

    // 16. Verify media in Saved Media list reflects expired status
    const savedListRes = await fetch(`${API_BASE}/media/saved/all`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const savedListData = await savedListRes.json();
    const savedItem = savedListData.savedMedia.find((i) => i.mediaId === mediaId || i.id);
    assert(
      savedItem && savedItem.isExpired === true,
      'Saved Media panel accurately reflects original expiration (isExpired: true)'
    );

    // 17. Owner ends chat early
    const endChatRes = await fetch(`${API_BASE}/chats/${chatId}/end`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const endChatData = await endChatRes.json();
    assert(endChatData.success, 'Owner ended conversation early, triggering resource purge');

    // 18. Attempting to send message to ended chat returns 410
    const sendAfterEndRes = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        chatId,
        message: 'This should not be delivered',
      }),
    });
    assert(
      sendAfterEndRes.status === 410,
      'Ended/expired chat rejects new messages with 410 Gone'
    );

    // Clean up test file
    if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);

    console.log('\n====================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('Fatal test error:', err);
  }
}

runTests();
