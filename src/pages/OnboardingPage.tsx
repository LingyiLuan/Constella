// ===========================================
// Onboarding Page - New User Setup
// ===========================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useProfile } from '@/hooks';
import {
  USER_CLASSES,
  SIGNAL_STATUSES,
  TECH_STACK_OPTIONS,
} from '@/lib/utils/constants';
import type { UserClass, SignalStatus, CreateUserInput } from '@/types';

type Step = 'call_sign' | 'class' | 'tech_stack' | 'signal' | 'location';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const { create, isCreating, error } = useProfile();

  const [step, setStep] = useState<Step>('call_sign');
  const [formData, setFormData] = useState<Partial<CreateUserInput>>({
    call_sign: '',
    class: undefined,
    tech_stack: [],
    signal_status: 'OPEN_PROTOCOL',
    location_city: '',
    location_country: '',
  });

  const steps: Step[] = ['call_sign', 'class', 'tech_stack', 'signal', 'location'];
  const currentStepIndex = steps.indexOf(step);

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setStep(steps[nextIndex]);
    }
  };

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setStep(steps[prevIndex]);
    }
  };

  const handleSubmit = async () => {
    const input: CreateUserInput = {
      call_sign: formData.call_sign || 'Anonymous',
      class: formData.class || 'Student',
      tech_stack: formData.tech_stack || [],
      signal_status: formData.signal_status || 'OPEN_PROTOCOL',
      location_city: formData.location_city || 'Unknown',
      location_country: formData.location_country || 'Unknown',
    };

    const profile = await create(input);
    if (profile) {
      await refreshProfile();
      navigate('/');
    }
  };

  const toggleTech = (tech: string) => {
    const current = formData.tech_stack || [];
    if (current.includes(tech)) {
      setFormData({
        ...formData,
        tech_stack: current.filter((t) => t !== tech),
      });
    } else if (current.length < 8) {
      setFormData({
        ...formData,
        tech_stack: [...current, tech],
      });
    }
  };

  return (
    <div className="min-h-screen bg-space-900 flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>CONFIGURING NODE</span>
            <span>{currentStepIndex + 1}/{steps.length}</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-500"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="glass glass-border rounded-lg p-8">
          {/* Step: Call Sign */}
          {step === 'call_sign' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Select your Call Sign</h2>
                <p className="text-sm text-gray-400">
                  This is how you'll appear on the network. No real names required.
                </p>
              </div>
              <input
                type="text"
                value={formData.call_sign}
                onChange={(e) =>
                  setFormData({ ...formData, call_sign: e.target.value })
                }
                placeholder="e.g., Dev_Luna, Rust_Witch, Code_Nova"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50"
                maxLength={30}
              />
            </div>
          )}

          {/* Step: Class */}
          {step === 'class' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Select your Class</h2>
                <p className="text-sm text-gray-400">
                  What best describes your current role?
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {USER_CLASSES.map((cls) => (
                  <button
                    key={cls.value}
                    onClick={() =>
                      setFormData({ ...formData, class: cls.value as UserClass })
                    }
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      formData.class === cls.value
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="font-medium text-sm">{cls.label}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-1">
                      {cls.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step: Tech Stack */}
          {step === 'tech_stack' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Equip your Tech Stack</h2>
                <p className="text-sm text-gray-400">
                  Select up to 8 technologies. This helps others find you.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
                {TECH_STACK_OPTIONS.map((tech) => (
                  <button
                    key={tech.value}
                    onClick={() => toggleTech(tech.value)}
                    className={`px-3 py-1.5 rounded text-sm transition-colors ${
                      formData.tech_stack?.includes(tech.value)
                        ? 'bg-purple-500/20 border-purple-500/50 border'
                        : 'bg-white/5 border border-white/10 hover:border-white/20'
                    }`}
                  >
                    {tech.value}
                  </button>
                ))}
              </div>
              <div className="text-xs text-gray-500">
                Selected: {formData.tech_stack?.length || 0}/8
              </div>
            </div>
          )}

          {/* Step: Signal */}
          {step === 'signal' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Set your Signal</h2>
                <p className="text-sm text-gray-400">
                  What kind of connections are you looking for?
                </p>
              </div>
              <div className="space-y-3">
                {SIGNAL_STATUSES.map((signal) => (
                  <button
                    key={signal.value}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        signal_status: signal.value as SignalStatus,
                      })
                    }
                    className={`w-full p-4 rounded-lg border text-left transition-colors ${
                      formData.signal_status === signal.value
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: signal.color }}
                      />
                      <div>
                        <div className="font-medium">{signal.label}</div>
                        <div className="text-sm text-gray-400">
                          {signal.description}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step: Location */}
          {step === 'location' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Set your Coordinates</h2>
                <p className="text-sm text-gray-400">
                  Only your city will be shown. We'll add a random offset for privacy.
                </p>
              </div>
              <div className="space-y-4">
                <input
                  type="text"
                  value={formData.location_city}
                  onChange={(e) =>
                    setFormData({ ...formData, location_city: e.target.value })
                  }
                  placeholder="City (e.g., San Francisco)"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50"
                />
                <input
                  type="text"
                  value={formData.location_country}
                  onChange={(e) =>
                    setFormData({ ...formData, location_country: e.target.value })
                  }
                  placeholder="Country (e.g., United States)"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50"
                />
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handleBack}
              disabled={currentStepIndex === 0}
              className="px-6 py-2 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Back
            </button>

            {step === 'location' ? (
              <button
                onClick={handleSubmit}
                disabled={isCreating || !formData.location_city || !formData.location_country}
                className="px-6 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isCreating ? 'Initializing...' : 'Go Online'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={
                  (step === 'call_sign' && !formData.call_sign) ||
                  (step === 'class' && !formData.class)
                }
                className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Continue
              </button>
            )}
          </div>
        </div>

        {/* Skip option */}
        <button
          onClick={() => navigate('/')}
          className="w-full mt-4 text-center text-sm text-gray-500 hover:text-gray-400"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
