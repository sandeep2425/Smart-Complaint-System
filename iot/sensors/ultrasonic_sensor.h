#pragma once
#include <Arduino.h>

class UltrasonicSensor {
public:
  UltrasonicSensor(int trigPin, int echoPin) : _trig(trigPin), _echo(echoPin) {}

  void begin() {
    pinMode(_trig, OUTPUT);
    pinMode(_echo, INPUT);
    Serial.println("[ULTRASONIC] HC-SR04 initialised. Trig:" + String(_trig) + " Echo:" + String(_echo));
  }

  float readCM() {
    // Trigger pulse
    digitalWrite(_trig, LOW); delayMicroseconds(2);
    digitalWrite(_trig, HIGH); delayMicroseconds(10);
    digitalWrite(_trig, LOW);

    long duration = pulseIn(_echo, HIGH, 30000); // 30ms timeout
    if (duration == 0) return -1; // out of range
    return duration * 0.034 / 2.0;
  }

private:
  int _trig, _echo;
};
