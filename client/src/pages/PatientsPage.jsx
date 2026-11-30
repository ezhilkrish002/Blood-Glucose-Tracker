import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, UserPlus, Users, X } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import EmptyState from '../components/common/EmptyState';
import PageLoader from '../components/common/PageLoader';
import Pagination from '../components/common/Pagination';
import SectionLoader from '../components/common/SectionLoader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import * as doctorApi from '../services/doctorService';

const SEARCH_PAGE_SIZE = 10;
const ASSIGNED_PAGE_SIZE = 10;

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchPagination, setSearchPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    limit: SEARCH_PAGE_SIZE,
  });
  const [searchPage, setSearchPage] = useState(1);
  const [searching, setSearching] = useState(false);
  const [assignedPage, setAssignedPage] = useState(1);
  const [assigningId, setAssigningId] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [removeLoading, setRemoveLoading] = useState(false);
  const searchTimer = useRef(null);

  const loadAssigned = async () => {
    setLoading(true);
    try {
      const res = await doctorApi.listPatients();
      setPatients(res.data.patients || []);
      setAssignedPage(1);
    } catch (err) {
      toast.error(err.message || 'Failed to load patients');
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    loadAssigned();
  }, []);

  useEffect(() => {
    setSearchPage(1);
  }, [query]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);

    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await doctorApi.searchPatients({
          q: query.trim(),
          page: searchPage,
          limit: SEARCH_PAGE_SIZE,
        });
        setSearchResults(res.data.patients || []);
        setSearchPagination(
          res.data.pagination || {
            page: searchPage,
            totalPages: 1,
            total: 0,
            limit: SEARCH_PAGE_SIZE,
          }
        );
      } catch (err) {
        toast.error(err.message || 'Search failed');
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [query, searchPage]);

  const assignedTotalPages = Math.max(1, Math.ceil(patients.length / ASSIGNED_PAGE_SIZE));
  const pagedAssigned = useMemo(() => {
    const start = (assignedPage - 1) * ASSIGNED_PAGE_SIZE;
    return patients.slice(start, start + ASSIGNED_PAGE_SIZE);
  }, [patients, assignedPage]);

  useEffect(() => {
    if (assignedPage > assignedTotalPages) {
      setAssignedPage(assignedTotalPages);
    }
  }, [assignedPage, assignedTotalPages]);

  const handleAssign = async (patientId) => {
    setAssigningId(patientId);
    try {
      await doctorApi.assignPatient(patientId);
      toast.success('Patient assigned');
      await loadAssigned();
      setSearchResults((prev) => prev.filter((p) => p.id !== patientId));
    } catch (err) {
      toast.error(err.message || 'Could not assign patient');
    } finally {
      setAssigningId(null);
    }
  };

  const handleUnassign = async () => {
    if (!removing) return;
    setRemoveLoading(true);
    try {
      await doctorApi.unassignPatient(removing.id);
      toast.success('Patient removed');
      setRemoving(null);
      await loadAssigned();
    } catch (err) {
      toast.error(err.message || 'Could not remove patient');
    } finally {
      setRemoveLoading(false);
    }
  };

  if (initialLoad && loading) {
    return <PageLoader label="Loading patients..." />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-text">Patients</h1>
        <p className="mt-1 text-sm text-muted">
          Assign patients and open their glucose reports.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <UserPlus size={16} className="text-primary" />
          Assign a patient
        </div>
        <div className="mt-3">
          <Input
            label="Search patients"
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="mt-4 space-y-2">
          {searching ? (
            <SectionLoader label="Searching patients..." minHeight="8rem" bordered={false} />
          ) : searchResults.length === 0 ? (
            <p className="text-sm text-muted">
              {query.trim()
                ? 'No unassigned patients matched your search.'
                : 'No unassigned patients available right now.'}
            </p>
          ) : (
            <>
              {searchResults.map((patient) => (
                <div
                  key={patient.id}
                  className="flex flex-col gap-3 rounded-xl border border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-text">{patient.name}</p>
                    <p className="text-sm text-muted">{patient.email}</p>
                  </div>
                  <Button
                    size="sm"
                    loading={assigningId === patient.id}
                    onClick={() => handleAssign(patient.id)}
                  >
                    Assign
                  </Button>
                </div>
              ))}
              <Pagination
                page={searchPagination.page}
                totalPages={searchPagination.totalPages}
                total={searchPagination.total}
                limit={searchPagination.limit || SEARCH_PAGE_SIZE}
                disabled={searching}
                onPageChange={setSearchPage}
              />
            </>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <Users size={16} className="text-primary" />
          Assigned patients
        </div>

        {loading ? (
          <SectionLoader label="Loading assigned patients..." minHeight="14rem" />
        ) : patients.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No patients assigned"
            description="Search above to assign a patient and start reviewing their reports."
          />
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
              <div className="hidden md:block">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-background/80 text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedAssigned.map((patient) => (
                      <tr key={patient.id} className="border-t border-border">
                        <td className="px-4 py-3 font-medium text-text">{patient.name}</td>
                        <td className="px-4 py-3 text-muted">{patient.email}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Link to={`/patients/${patient.id}/reports`}>
                              <Button size="sm" variant="outline">
                                View reports
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setRemoving(patient)}
                            >
                              <X size={14} />
                              Remove
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 p-3 md:hidden">
                {pagedAssigned.map((patient) => (
                  <div key={patient.id} className="rounded-xl border border-border p-3">
                    <p className="font-medium text-text">{patient.name}</p>
                    <p className="text-sm text-muted">{patient.email}</p>
                    <div className="mt-3 flex gap-2">
                      <Link to={`/patients/${patient.id}/reports`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          View reports
                        </Button>
                      </Link>
                      <Button size="sm" variant="ghost" onClick={() => setRemoving(patient)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Pagination
              page={assignedPage}
              totalPages={assignedTotalPages}
              total={patients.length}
              limit={ASSIGNED_PAGE_SIZE}
              disabled={loading}
              onPageChange={setAssignedPage}
            />
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove patient?"
        message={
          removing
            ? `${removing.name} will no longer appear in your assigned list.`
            : ''
        }
        confirmLabel="Remove"
        danger
        loading={removeLoading}
        onCancel={() => setRemoving(null)}
        onConfirm={handleUnassign}
      />
    </div>
  );
}
