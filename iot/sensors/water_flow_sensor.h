#pragma once
#include <Arduino.h>

volatile long _pulseCount = 0;
void IRAM_ATTR _flowISR() { _pulseCount++; }

class WaterFlowSensor {
public:
  WaterFlowSensor(int pin) : _pin(pin) {}

  void begin() {
    pinMode(_pin, INPUT_PULLUP);
    attachInterrupt(digitalPinToInterrupt(_pin), _flowISR, FALLING);
    _lastTime = millis();
    Serial.println("[WATER] YF-S201 flow sensor initialised on pin " + String(_pin));
  }

  // Returns flow rate in Litres/minute
  float getFlowRateLPM() {
    unsigned long now = millis();
    unsigned long elapsed = now - _lastTime;
    if (elapsed < 1000) return _lastRate; // return cached value under 1s

    noInterrupts();
    long pulses = _pulseCount;
    _pulseCount = 0;
    interrupts();

    // YF-S201: 7.5 pulses per second per L/min
    float frequency = pulses / (elapsed / 1000.0);
    _lastRate = frequency / 7.5;
    _lastTime = now;
    return _lastRate;
  }

private:
  int _pin;
  unsigned long _lastTime;
  float _lastRate = 0;
};
