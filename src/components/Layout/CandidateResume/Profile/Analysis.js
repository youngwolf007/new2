import React, { useCallback, useEffect, useState } from "react";
import ExpandableRowGroupDemoProfile, {
  ExpandableProfile,
} from "./ExpandableRowGroupDemoProfile";
import { GetProfilesWithEvaluation } from "../../../../services/profile/profileServices";
import { EvaluateProfileAI } from "../../../../services/genAI/genAIServices";
import {
  setTotalCandidates,
  setcompleted,
  setInProgress,
  setFailed,
  setBestSuitable,
  setTotalAnalysis,
  setBestSuitableValue,
  setTotalAnalysisDB,
} from "../../../../features/CandidateAnalysis/candidateAnalysisSlice";
import { useDispatch } from "react-redux";
import {
  GetScoreFilter,
  SaveScoreFilter,
} from "../../../../services/candidate/candidateService";
import Loader from "../../../Loader";
import { setToInitialState } from "../../../../features/CandidateAnalysis/candidateAnalysisSlice";

const Analysis = ({ jobCode, setReRenderKey }) => {
  const dispatch = useDispatch();

  const [profiles, setProfiles] = useState([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingTasks, setLoadingTasks] = useState(new Set());
  const isLoading = loadingTasks.size > 0;
  const [error, setError] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [scoreFilter, setScoreFilter] = useState(0);
  const startTask = (taskName) => {
    setLoadingTasks((prev) => {
      const updated = new Set(prev);
      updated.add(taskName);
      return updated;
    });
  };
  const endTask = (taskName) => {
    setLoadingTasks((prev) => {
      const updated = new Set(prev);
      updated.delete(taskName);
      return updated;
    });
  };

  // Fetch profiles from API
  const fetchProfiles = async () => {
    setError(null);
    startTask(fetchProfiles.name);
    try {
      // Replace with your actual API endpoint
      const data = await GetProfilesWithEvaluation({ JobCode: jobCode });
      // Add evaluationStatus property

      let inProgress = 0;
      let bestSuitable = 0;

      const profilesWithStatus = data.map((profile) => {
        if (!profile.isAnalysed) inProgress++;
        if (
          JSON.parse(profile.profileAIEvaluation)?.overallScore >= scoreFilter
        )
          bestSuitable++;
        return {
          ...profile,
          evaluationStatus:
            profile.isAnalysed === true ? "evaluated" : "pending",
          profileAIEvaluation: JSON.parse(profile.profileAIEvaluation),
        };
      });

      setProfiles(() => {
        return profilesWithStatus.sort((a, b) => {
          if (a.profileAIEvaluation === null) return 1;
          if (b.profileAIEvaluation === null) return -1;

          return (
            b.profileAIEvaluation.overallScore -
            a.profileAIEvaluation.overallScore
          );
        });
      });

      dispatch(setTotalCandidates(data.length));
      dispatch(setBestSuitableValue(bestSuitable));
      dispatch(setTotalAnalysis(inProgress));
      dispatch(setTotalAnalysisDB(data.length - inProgress));
      dispatch(setInProgress());
    } catch (err) {
      console.error("Failed to fetch profiles:", err);
      setError("Failed to load profiles. Please try again later.");
    } finally {
      endTask(fetchProfiles.name);
    }
  };
  const fetchScoreFilter = async () => {
    startTask(fetchScoreFilter.name);
    try {
      const filter = await GetScoreFilter(jobCode);
      setScoreFilter(Number(filter));
    } catch (err) {
      setScoreFilter(5);
    } finally {
      endTask(fetchScoreFilter.name);
    }
  };
  useEffect(() => {
    const loadIntialData = async () => {
      setInitialLoadComplete(false);
      try {
        await fetchScoreFilter();
        await fetchProfiles();
      } finally {
        setInitialLoadComplete(true);
      }
    };
    if (jobCode) {
      loadIntialData();
    }
  }, [jobCode]);

  // Auto-start evaluation once profiles are loaded
  useEffect(() => {
    if (
      initialLoadComplete &&
      !isEvaluating &&
      profiles.length > 0 &&
      profiles.some((p) => p?.evaluationStatus === "pending")
    ) {
      setIsEvaluating(true);
    }
  }, [initialLoadComplete]);

  const evaluateProfile = useCallback(async (profile) => {
    const res = await EvaluateProfileAI({
      applicationId: profile.applicationCode,
      jobcode: jobCode,
    });
    let status = res ? "evaluated" : "failed";
    const profileAIEvaluation = res;

    return { ...profile, evaluationStatus: status, profileAIEvaluation };
  }, []);

  // Evaluation logic
  useEffect(() => {
    let isMounted = true;

    const runEvaluation = async () => {
      if (!isEvaluating || currentIndex >= profiles.length) return;

      // Skip already evaluated profiles
      if (profiles[currentIndex]?.evaluationStatus === "evaluated") {
        if (isMounted) {
          if (currentIndex + 1 < profiles.length) {
            setCurrentIndex((prev) => prev + 1);
          } else {
            setIsEvaluating(false);
            setCurrentIndex(0);
          }
        }
        return;
      }

      try {
        const updatedProfile = await evaluateProfile(profiles[currentIndex]);

        if (isMounted) {
          setProfiles((prevProfiles) => {
            const newProfiles = [...prevProfiles];
            newProfiles[currentIndex] = updatedProfile;

            return newProfiles.sort((a, b) => {
              if (a.profileAIEvaluation === null) return 1;
              if (b.profileAIEvaluation === null) return -1;

              return (
                b.profileAIEvaluation.overallScore -
                a.profileAIEvaluation.overallScore
              );
            });
          });

          if (updatedProfile.profileAIEvaluation === null)
            dispatch(setFailed());
          else {
            if (updatedProfile.profileAIEvaluation?.overallScore >= scoreFilter)
              dispatch(setBestSuitable());
            dispatch(setcompleted());
          }
          dispatch(setInProgress());

          if (currentIndex + 1 < profiles.length) {
            setCurrentIndex((prev) => prev + 1);
          } else {
            setIsEvaluating(false);
            setCurrentIndex(0);
          }
        }
      } catch (err) {
        console.error(
          `Error evaluating profile ${profiles[currentIndex].id}:`,
          err
        );
        if (isMounted) {
          setIsEvaluating(false);
        }
      }
    };

    runEvaluation();

    return () => {
      isMounted = false;
    };
  }, [isEvaluating, currentIndex, profiles, evaluateProfile]);

  const handleStartEvaluation = () => {
    setIsEvaluating(true);
  };

  const handleStopEvaluation = () => {
    setIsEvaluating(false);
  };

  const handleSaveFilter = async (filter) => {
    await SaveScoreFilter({ jobCode, filter });
    setReRenderKey((prev) => prev + 1);
  };
  return (
    <>
      {!initialLoadComplete ? (
        <Loader />
      ) : (
        <ExpandableRowGroupDemoProfile
          profiles={profiles}
          setProfiles={setProfiles}
          onReevaluate={evaluateProfile}
          inAnalyingQueue={!initialLoadComplete || isEvaluating}
          initialScoreFilter={scoreFilter}
          onSaveFilter={handleSaveFilter}
        />
      )}
    </>
  );
};

export default Analysis;
