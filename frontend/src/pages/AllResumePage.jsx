import React, { useEffect } from 'react'
import { useState } from 'react'
import toast from 'react-hot-toast';
import axios from 'axios';
import { useContext } from 'react';
import { UserContext } from "../contex/userContex"

const AllResumePage = () => {
  const [allResume, setAllResume] = useState([]);
  const { usertoken, backendurl } = useContext(UserContext);
  const previousActivities = async () => {
    try {
      const response = await axios.get(backendurl + '/api/v1/previous-activities', {
        headers: {
          authtoken: usertoken
        }
      });
      if (response.data.success) {
        setAllResume(response?.data?.previousActivities);
      }
      else {
        toast.error(response.data.message);
      }
    }
    catch (error) {
      toast.error(error.message || error.response?.data?.message);
    }
  }
  useEffect(() => {
    previousActivities()
  }, [usertoken]);

  const getScoreColor = (score) => {
    if (score >= 80) return "green";
    if (score >= 60) return "orange";
    return "red";
  };
  console.log(allResume);
  return (
    <div className="p-6 md:p-10 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-8 tracking-tight">
          Your Previous Activities
        </h2>

        {allResume.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
            <p className="text-slate-500 text-lg">No activities found.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {allResume.map((activity) => (
              <div
                key={activity._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-md hover:shadow-xl transition-all duration-300 p-6 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  {/* File Name & Match Score Header */}
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <div>
                      <span className="inline-block text-xs font-semibold tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md mb-1.5">
                        {activity.fileName || "Resume.pdf"}
                      </span>
                      <h3 className="font-bold text-slate-800 text-lg line-clamp-1">
                        {activity.jobDescription}
                      </h3>
                    </div>

                    <span
                      className="px-3 py-1 rounded-full text-white font-bold text-sm shadow-sm shrink-0"
                      style={{ backgroundColor: getScoreColor(activity.matchScore) }}
                    >
                      {activity.matchScore}%
                    </span>
                  </div>

                  <hr className="border-slate-100 my-4" />

                  {/* Missing Skills Pills */}
                  <div className="mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Missing Skills
                    </span>
                    {activity.missingSkills?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {activity.missingSkills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-rose-50 text-rose-700 font-medium px-2.5 py-1 rounded-lg border border-rose-100/50"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-emerald-600 font-medium">None! Great match.</span>
                    )}
                  </div>

                  {/* Suggestions */}
                  <div className="text-slate-600 text-sm bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Suggestions
                    </span>
                    <p className="line-clamp-3 leading-relaxed">{activity.suggestions}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

}

export default AllResumePage
