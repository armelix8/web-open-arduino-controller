/*
 * ESP32-C6 Wi-Fi WebSocket bridge for Open Arduino Controller
 *
 * 1. Install "WebSockets" by Links2004 via Arduino Library Manager
 * 2. Set WIFI_SSID / WIFI_PASSWORD below
 * 3. Flash to ESP32-C6, open Serial Monitor at 115200
 * 4. Note the printed IP, then in the app choose ESP32 Wi-Fi → enter that IP
 *
 * Protocol: newline-terminated text commands over ws://{ip}:81/ws
 */

#include <WiFi.h>
#include <WebSocketsServer.h>

#ifndef WIFI_SSID
#define WIFI_SSID "YOUR_WIFI_SSID"
#endif
#ifndef WIFI_PASSWORD
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
#endif

static const uint16_t WS_PORT = 81;
static const int LED_PIN = 2;  // change if your C6 board uses another LED

WebSocketsServer webSocket(WS_PORT);
String inputBuffer = "";

void notifyAll(const String &msg) {
  String line = msg + "\n";
  webSocket.broadcastTXT(line);
  Serial.print("TX ");
  Serial.print(line);
}

void handleCommand(String cmd) {
  cmd.trim();
  cmd.toUpperCase();
  if (cmd == "LED_ON") {
    digitalWrite(LED_PIN, HIGH);
    notifyAll("OK");
  } else if (cmd == "LED_OFF") {
    digitalWrite(LED_PIN, LOW);
    notifyAll("OK");
  } else if (cmd.startsWith("SERVO:")) {
    notifyAll("OK");
  } else if (cmd.startsWith("RGB:")) {
    notifyAll("OK");
  } else if (cmd == "TEMP?") {
    notifyAll("TEMP:26.4,HUM:60");
  } else if (cmd == "STATUS?") {
    notifyAll("STATUS:OK");
  } else if (cmd == "STOP") {
    digitalWrite(LED_PIN, LOW);
    notifyAll("OK");
  } else if (cmd == "PING") {
    notifyAll("PONG");
  } else {
    notifyAll("ERROR");
  }
}

void ingest(uint8_t *payload, size_t length) {
  for (size_t i = 0; i < length; i++) {
    char c = (char)payload[i];
    if (c == '\n' || c == '\r') {
      if (inputBuffer.length() > 0) {
        handleCommand(inputBuffer);
        inputBuffer = "";
      }
    } else {
      inputBuffer += c;
      if (inputBuffer.length() > 200) inputBuffer = "";
    }
  }
}

void onWebSocketEvent(uint8_t num, WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {
    case WStype_CONNECTED: {
      IPAddress ip = webSocket.remoteIP(num);
      Serial.printf("WS client %u connected from %s\n", num, ip.toString().c_str());
      webSocket.sendTXT(num, "STATUS:OK\n");
      break;
    }
    case WStype_DISCONNECTED:
      Serial.printf("WS client %u disconnected\n", num);
      break;
    case WStype_TEXT:
      Serial.print("RX ");
      Serial.write(payload, length);
      Serial.println();
      ingest(payload, length);
      break;
    default:
      break;
  }
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  Serial.begin(115200);
  delay(200);

  Serial.println();
  Serial.println("Open Arduino Controller — ESP32-C6 Wi-Fi");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  uint8_t tries = 0;
  while (WiFi.status() != WL_CONNECTED && tries < 60) {
    delay(500);
    Serial.print(".");
    tries++;
  }
  Serial.println();

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Wi-Fi failed. Check WIFI_SSID / WIFI_PASSWORD.");
    return;
  }

  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
  Serial.printf("WebSocket: ws://%s:%u/ws\n", WiFi.localIP().toString().c_str(), WS_PORT);

  // Links2004 WebSocketsServer uses begin() then path is any; clients use /ws
  webSocket.begin();
  webSocket.onEvent(onWebSocketEvent);
  Serial.println("Ready.");
}

void loop() {
  webSocket.loop();
}
