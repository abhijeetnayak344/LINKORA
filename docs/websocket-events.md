# LINKORA: WebSocket & Real-Time Event Catalog

**Protocol:** Socket.IO v4 (over WSS / WS with polling fallback)  
**Handshake Authentication:** JWT Access Token passed in `auth.token` or `Authorization` header.

---

## 1. Presence & Lifecycle Events

### Client -> Server
- `disconnect`: Triggered automatically on socket close.

### Server -> Client
- `user:presence`: Broadcasts status updates (`ONLINE`, `IDLE`, `DND`, `OFFLINE`).
  ```json
  { "userId": "uuid", "presence": "ONLINE" }
  ```

---

## 2. Room Navigation & Scoping

### Client -> Server
- `channel:join` (`channelId: string`): Subscribes client to server channel room.
- `channel:leave` (`channelId: string`): Unsubscribes client from channel room.
- `conversation:join` (`conversationId: string`): Subscribes client to DM thread room.
- `conversation:leave` (`conversationId: string`): Unsubscribes client from DM room.

---

## 3. Real-Time Messaging & Feedback

### Client -> Server
- `typing:start`: Emitted when user types in composer.
  ```json
  { "targetType": "channel" | "conversation", "targetId": "uuid" }
  ```
- `typing:stop`: Emitted when user stops typing.

### Server -> Client
- `message:new`: Dispatched when any participant sends a message in the channel/conversation.
- `message:update`: Dispatched when a message is edited.
- `message:delete`: Dispatched when a message is removed.
- `message:reaction`: Dispatched when an emoji reaction is added or removed.
- `user:typing`: Informs users of active typers in the current channel or DM.

---

## 4. WebRTC Voice & Video Signaling

### Client -> Server
- `voice:join`: Joins a voice room mesh.
  ```json
  { "channelId": "uuid", "peerId": "socketId" }
  ```
- `voice:signal`: Relays WebRTC session descriptions (SDP offer / answer) and ICE candidates.
  ```json
  { "targetSocketId": "id", "channelId": "uuid", "signal": { "type": "offer" | "answer" | "candidate", ... } }
  ```
- `voice:state`: Updates mute, deafen, camera, or screen share status.
  ```json
  { "channelId": "uuid", "isMuted": boolean, "isDeafened": boolean, "isVideoOn": boolean, "isScreenSharing": boolean }
  ```
- `voice:speaking`: Emitted on Web Audio API voice volume detection.
  ```json
  { "channelId": "uuid", "isSpeaking": boolean }
  ```
- `voice:leave` (`channelId: string`): Gracefully disconnects from voice room.

### Server -> Client
- `voice:participants`: Initial list of existing room participants sent to newly joined peer.
- `voice:user-joined`: Broadcast when a new participant joins voice.
- `voice:user-left`: Broadcast when a participant leaves voice.
- `voice:signal`: Delivers WebRTC offer/answer/candidate from another peer.
- `voice:state-updated`: Updates audio/video icon badges on participants grid.
- `voice:speaking`: Triggers real-time pulsing green border halo around speaker avatar.

---

## 5. Reward Engine Alerts

### Server -> Client
- `reward:earned`: Dispatched directly to a user room (`user:<userId>`) when points are minted or level increases.
  ```json
  {
    "awarded": true,
    "points": 2,
    "reason": "Earned 2 LINKORA points!",
    "currentBalance": 84,
    "newLevel": 2
  }
  ```
