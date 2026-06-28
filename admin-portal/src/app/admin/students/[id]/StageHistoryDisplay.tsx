"use client";

import { STAGE_LABELS, STAGE_COLORS, STAGE_ORDER } from "@/lib/stage-constants";
import type { Stage, StageHistory } from "@/generated/prisma";

interface StageHistoryDisplayProps {
  thesisId: string;
  stageHistory: StageHistory[];
  currentStage: Stage;
}

export default function StageHistoryDisplay({
  thesisId,
  stageHistory,
  currentStage,
}: StageHistoryDisplayProps) {
  return (
    <div className="border rounded-md p-4 bg-white">
      <h3 className="font-semibold mb-4">Progress Timeline</h3>
      
      {/* Stage Progress Bar */}
      <div className="mb-6 relative">
        <div className="flex items-center justify-between relative">
          {/* Progress line */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-green-600 z-0 transition-all"
            style={{
              width: `${((STAGE_ORDER.indexOf(currentStage) + 1) / STAGE_ORDER.length) * 100}%`,
            }}
          />
          
          {/* Stage indicators */}
          {STAGE_ORDER.map((stage, index) => {
            const isCompleted = STAGE_ORDER.indexOf(currentStage) >= index;
            const isCurrent = currentStage === stage;
            
            return (
              <div key={stage} className="flex-1 flex flex-col items-center relative z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                    isCompleted
                      ? isCurrent
                        ? "bg-blue-600 text-white ring-2 ring-blue-300"
                        : "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {index + 1}
                </div>
                <div className="mt-2 text-xs text-center max-w-[100px]">
                  <div className={`font-medium ${isCurrent ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-400"}`}>
                    {STAGE_LABELS[stage].split(" ")[0]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Stage Badge */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Current Stage:</span>
          <span
            className={`px-3 py-1 rounded text-sm font-medium ${STAGE_COLORS[currentStage]}`}
          >
            {STAGE_LABELS[currentStage]}
          </span>
        </div>
      </div>

      {/* Stage History Timeline */}
      <div>
        <h4 className="text-sm font-semibold mb-3">Stage History</h4>
        {stageHistory.length > 0 ? (
          <div className="space-y-3">
            {stageHistory.map((entry, index) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 pb-3 border-b last:border-b-0"
              >
                <div className="flex-shrink-0">
                  <div
                    className={`w-3 h-3 rounded-full mt-1.5 ${STAGE_COLORS[entry.stage as Stage].split(" ")[0]}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${STAGE_COLORS[entry.stage as Stage]}`}
                    >
                      {STAGE_LABELS[entry.stage as Stage]}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {entry.changedByRole && (
                    <div className="text-xs text-gray-500">
                      Changed by: {entry.changedByRole}
                      {entry.changedBy && ` (${entry.changedBy})`}
                    </div>
                  )}
                  {entry.notes && (
                    <div className="text-xs text-gray-600 mt-1 italic">
                      {entry.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No stage history available</p>
        )}
      </div>
    </div>
  );
}

