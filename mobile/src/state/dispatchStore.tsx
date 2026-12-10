import React, { createContext, useContext, useState } from "react";
import {
  INITIAL_CHECKLIST,
  INITIAL_CREW,
  INITIAL_JOBS,
  INITIAL_PHOTOS,
  RESCHEDULE_WINDOWS,
  SAMPLE_SIGNATURE_PATHS,
  type ChecklistTask,
  type CrewMember,
  type IssueKind,
  type JobRecord,
  type PhotoSlot,
} from "../data/jobs";

interface DispatchContextValue {
  jobs: JobRecord[];
  activeJobId: string;
  setActiveJobId: (id: string) => void;
  activeJob: JobRecord;
  checklist: ChecklistTask[];
  toggleTask: (id: string) => void;
  fieldNote: string;
  setFieldNote: (note: string) => void;
  photos: PhotoSlot[];
  togglePhotoCaptured: (id: PhotoSlot["id"]) => void;
  signaturePaths: string[];
  setSignaturePaths: React.Dispatch<React.SetStateAction<string[]>>;
  signeeName: string;
  setSigneeName: (name: string) => void;
  issueKind: IssueKind;
  setIssueKind: (kind: IssueKind) => void;
  selectedPart: string;
  setSelectedPart: (part: string) => void;
  delayMinutes: number;
  setDelayMinutes: (mins: number) => void;
  issueNotes: string;
  setIssueNotes: (text: string) => void;
  rescheduleWindow: string;
  setRescheduleWindow: (windowLabel: string) => void;
  notifyCustomerSms: boolean;
  setNotifyCustomerSms: (v: boolean) => void;
  notifyDispatcher: boolean;
  setNotifyDispatcher: (v: boolean) => void;
  crew: CrewMember[];
  markJobStatus: (jobId: string, status: JobRecord["status"]) => void;
}

const DispatchContext = createContext<DispatchContextValue | null>(null);

export function DispatchProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<JobRecord[]>(INITIAL_JOBS);
  const [activeJobId, setActiveJobId] = useState<string>("204");
  const [checklist, setChecklist] = useState<ChecklistTask[]>(INITIAL_CHECKLIST);
  const [fieldNote, setFieldNote] = useState<string>(
    "Found swollen 45/5 µF capacitor reading 18 µF on Hermetic leg. Installed fresh OEM-spec replacement and verified compressor amp draw at 11.4A.",
  );
  const [photos, setPhotos] = useState<PhotoSlot[]>(INITIAL_PHOTOS);
  const [signaturePaths, setSignaturePaths] = useState<string[]>(SAMPLE_SIGNATURE_PATHS);
  const [signeeName, setSigneeName] = useState<string>("Elena Vasquez");
  const [issueKind, setIssueKind] = useState<IssueKind>("missing_part");
  const [selectedPart, setSelectedPart] = useState<string>("1/3 HP Blower Motor");
  const [delayMinutes, setDelayMinutes] = useState<number>(45);
  const [issueNotes, setIssueNotes] = useState<string>(
    "Supply house on 5th St confirmed 2 units in stock. Heading over after wrapping condenser check.",
  );
  const [rescheduleWindow, setRescheduleWindow] = useState<string>(RESCHEDULE_WINDOWS[0].label);
  const [notifyCustomerSms, setNotifyCustomerSms] = useState<boolean>(true);
  const [notifyDispatcher, setNotifyDispatcher] = useState<boolean>(true);
  const [crew, setCrew] = useState<CrewMember[]>(INITIAL_CREW);

  const activeJob = jobs.find((j) => j.id === activeJobId) ?? jobs[0]!;

  function toggleTask(id: string) {
    setChecklist((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function togglePhotoCaptured(id: PhotoSlot["id"]) {
    setPhotos((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              captured: !p.captured,
              capturedAt: !p.captured ? "11:12 AM" : undefined,
            }
          : p,
      ),
    );
  }

  function markJobStatus(jobId: string, status: JobRecord["status"]) {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
    if (status === "delayed" || status === "on_site" || status === "done") {
      setCrew((prev) =>
        prev.map((m) =>
          m.id === "m1"
            ? {
                ...m,
                status,
                statusDetail:
                  status === "delayed"
                    ? `Delayed · ${selectedPart} (+${delayMinutes}m)`
                    : status === "done"
                      ? "Signed off · en route to #WO-205"
                      : "On site · active work order",
                completedStops: status === "done" ? 2 : m.completedStops,
              }
            : m,
        ),
      );
    }
  }

  return (
    <DispatchContext.Provider
      value={{
        jobs,
        activeJobId,
        setActiveJobId,
        activeJob,
        checklist,
        toggleTask,
        fieldNote,
        setFieldNote,
        photos,
        togglePhotoCaptured,
        signaturePaths,
        setSignaturePaths,
        signeeName,
        setSigneeName,
        issueKind,
        setIssueKind,
        selectedPart,
        setSelectedPart,
        delayMinutes,
        setDelayMinutes,
        issueNotes,
        setIssueNotes,
        rescheduleWindow,
        setRescheduleWindow,
        notifyCustomerSms,
        setNotifyCustomerSms,
        notifyDispatcher,
        setNotifyDispatcher,
        crew,
        markJobStatus,
      }}
    >
      {children}
    </DispatchContext.Provider>
  );
}

export function useDispatch() {
  const ctx = useContext(DispatchContext);
  if (!ctx) throw new Error("useDispatch must be used inside DispatchProvider");
  return ctx;
}
