#pragma once
#include <Arduino.h>

class GasSensor {
public:
  GasSensor(int pin) : _pin(pin) {}

  void begin() {
    pinMode(_pin, INPUT);
    Serial.println("[GAS] MQ-2 sensor initialised on pin " + String(_pin));
  }

  int read() {
    // Average 5 readings to reduce noise
    long sum = 0;
    for (int i = 0; i < 5; i++) { sum += analogRead(_pin); delay(10); }
    int raw = sum / 5;
    // Map ESP32 ADC 12-bit (0-4095) to approximate ppm 0-1000
    return map(raw, 0, 4095, 0, 1000);
  }

private:
  int _pin;
};
