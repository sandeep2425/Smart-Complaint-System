/*
 * Smart Complaint System — ESP32 IoT Node
 * Combines: MQ-2 Gas Sensor | HC-SR04 Ultrasonic | YF-S201 Water Flow
 *
 * On threshold breach → POST to backend /api/iot/complaint
 *
 * WIRING:
 *   MQ-2        → A0 (analog pin 34)
 *   HC-SR04     → Trig: GPIO 5, Echo: GPIO 18
 *   YF-S201     → GPIO 4 (interrupt)
 *
 * SETUP:
 *   1. Install ESP32 board in Arduino IDE
 *   2. Set WIFI_SSID, WIFI_PASS, SERVER_URL below
 *   3. Upload to your ESP32 board
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "sensors/gas_sensor.h"
#include "sensors/ultrasonic_sensor.h"
#include "sensors/water_flow_sensor.h"

// ─── Configuration ────────────────────────────────────────────────────────────
const char* WIFI_SSID    = "YOUR_WIFI_SSID";
const char* WIFI_PASS    = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL   = "http://192.168.1.100:8080/api/iot/complaint";
const char* DEVICE_ID    = "ESP32-NODE-01";
const char* LOCATION     = "Block-A, Main Gate";

// ─── Thresholds ───────────────────────────────────────────────────────────────
#define GAS_THRESHOLD        400     // ppm — above triggers alert
#define WASTE_THRESHOLD_CM   20      // cm — bin full if distance < this
#define FLOW_RATE_THRESHOLD  0.5     // L/min — below this with tap open = leak

// ─── Sensor pins ──────────────────────────────────────────────────────────────
#define GAS_PIN       34
#define TRIG_PIN       5
#define ECHO_PIN      18
#define FLOW_PIN       4

// ─── Cooldown: don't spam the same alert (ms) ────────────────────────────────
#define ALERT_COOLDOWN 300000UL   // 5 minutes

GasSensor    gasSensor(GAS_PIN);
UltrasonicSensor ultraSensor(TRIG_PIN, ECHO_PIN);
WaterFlowSensor flowSensor(FLOW_PIN);

unsigned long lastGasAlert  = 0;
unsigned long lastWasteAlert = 0;
unsigned long lastFlowAlert  = 0;

// ─── Setup ────────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("=== Smart Complaint System — IoT Node ===");
  Serial.print("Connecting to WiFi: "); Serial.println(WIFI_SSID);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500); Serial.print("."); attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected ✓");
    Serial.print("IP: "); Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi failed — check credentials");
  }

  gasSensor.begin();
  ultraSensor.begin();
  flowSensor.begin();

  Serial.println("Sensors initialised. Monitoring started.\n");
}

// ─── Main loop ────────────────────────────────────────────────────────────────
void loop() {
  unsigned long now = millis();

  // 1. Gas / Air Quality
  int gasLevel = gasSensor.read();
  Serial.printf("[GAS]       Level = %d ppm\n", gasLevel);
  if (gasLevel > GAS_THRESHOLD && (now - lastGasAlert > ALERT_COOLDOWN)) {
    String desc = "High gas/smoke level detected. Sensor reading: " + String(gasLevel) + " ppm. Possible gas leak or fire hazard.";
    sendComplaint(desc, "Air Quality", "URGENT");
    lastGasAlert = now;
  }

  // 2. Waste bin level (ultrasonic)
  float distance = ultraSensor.readCM();
  Serial.printf("[WASTE BIN] Distance = %.1f cm\n", distance);
  if (distance > 0 && distance < WASTE_THRESHOLD_CM && (now - lastWasteAlert > ALERT_COOLDOWN)) {
    String desc = "Waste bin is full. Ultrasonic distance: " + String(distance, 1) + " cm. Immediate collection required.";
    sendComplaint(desc, "Waste Management", "HIGH");
    lastWasteAlert = now;
  }

  // 3. Water flow (leak detection)
  float flowRate = flowSensor.getFlowRateLPM();
  Serial.printf("[WATER]     Flow rate = %.2f L/min\n", flowRate);
  if (flowRate > 0 && flowRate < FLOW_RATE_THRESHOLD && (now - lastFlowAlert > ALERT_COOLDOWN)) {
    String desc = "Abnormal water flow detected. Flow rate: " + String(flowRate, 2) + " L/min. Possible pipe leak or blockage.";
    sendComplaint(desc, "Water", "HIGH");
    lastFlowAlert = now;
  }

  Serial.println("─────────────────────────────────────────");
  delay(10000);  // Read every 10 seconds
}

// ─── HTTP POST to backend ─────────────────────────────────────────────────────
void sendComplaint(String description, String category, String priority) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[ALERT] WiFi not connected — complaint not sent");
    return;
  }

  Serial.printf("[ALERT] Sending complaint: %s\n", description.c_str());

  StaticJsonDocument<512> doc;
  doc["description"] = description;
  doc["category"]    = category;
  doc["priority"]    = priority;
  doc["deviceId"]    = DEVICE_ID;
  doc["location"]    = LOCATION;
  doc["source"]      = "IOT";

  String payload;
  serializeJson(doc, payload);

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  int responseCode = http.POST(payload);
  if (responseCode > 0) {
    Serial.printf("[ALERT] Server responded: %d\n", responseCode);
    String response = http.getString();
    Serial.println(response);
  } else {
    Serial.printf("[ALERT] HTTP error: %s\n", http.errorToString(responseCode).c_str());
  }
  http.end();
}
