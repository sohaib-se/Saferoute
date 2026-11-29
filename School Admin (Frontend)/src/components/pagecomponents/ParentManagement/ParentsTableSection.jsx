import React, { useState } from 'react';
import {
  MdSearch,
  MdAdd,
  MdFileDownload,
  MdCall,
  MdDirectionsBus,
  MdEdit,
  MdVisibility,
  MdChevronLeft,
  MdChevronRight,
  MdSchool,
  MdVpnKey,
  MdDeleteOutline,
} from 'react-icons/md';

const ParentsTableSection = ({
  onAddParentClick,
  parentsList = [],
  isLoading = false,
  onViewCredentials,
  onViewParent,
  onEditParent,
  onDeleteParent,
}) => {
  const ITEMS_PER_PAGE = 10;
  const [searchTerm, setSearchTerm] = useState('');
  const [activePage, setActivePage] = useState(1);

  const filteredParents = parentsList.filter((parent) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (parent.name || '').toLowerCase().includes(term) ||
      (parent.email || '').toLowerCase().includes(term) ||
      (parent.phone || '').toLowerCase().includes(term) ||
      (parent.children || []).some((c) => (c.name || '').toLowerCase().includes(term))
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredParents.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(activePage, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredParents.length);
  const paginatedParents = filteredParents.slice(startIndex, endIndex);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setActivePage(1);
  };

  const handleExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(filteredParents, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', 'parents_export.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden font-sans" data-purpose="parents-management-container">
      {/* Table Top Toolbar */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Parents Directory</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
              {parentsList.length} Registered
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <MdSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white text-slate-800 placeholder-slate-400 transition-all font-sans"
                placeholder="Search parent, phone, child..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition shadow-2xs cursor-pointer"
            >
              <MdFileDownload size={16} className="text-slate-500" />
              <span>Export</span>
            </button>

            {/* Add Parent Primary Button */}
            <button
              onClick={onAddParentClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-semibold transition shadow-xs cursor-pointer"
            >
              <MdAdd size={16} />
              <span>Add Parent</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Responsive Wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/60 border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4 w-12 text-center" scope="col">#</th>
              <th className="py-3.5 px-4" scope="col">PROFILE</th>
              <th className="py-3.5 px-4" scope="col">NAME &amp; EMAIL</th>
              <th className="py-3.5 px-4" scope="col">PHONE NUMBER</th>
              <th className="py-3.5 px-4" scope="col">LINKED CHILDREN</th>
              <th className="py-3.5 px-4" scope="col">ASSIGNED ROUTE &amp; BUS</th>
              <th className="py-3.5 px-4 text-center" scope="col">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-xs font-normal">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-slate-500 font-medium">Fetching parents & guardians from database...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedParents.length > 0 ? (
              paginatedParents.map((parent, idx) => (
                <tr key={parent.id || parent.phone + idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 text-center text-slate-400 font-medium">
                    {startIndex + idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className={`w-8 h-8 rounded-full ${parent.avatarBg || 'bg-blue-100 text-blue-600'} font-bold flex items-center justify-center text-xs`}>
                      {parent.initials || 'PA'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 leading-tight">{parent.name}</div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{parent.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium">
                      <MdCall className="text-slate-400" size={14} />
                      <span>{parent.phone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col gap-1">
                      {(parent.children || []).length > 0 ? (
                        parent.children.map((child, cIdx) => (
                          <span key={cIdx} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] bg-slate-100/80 text-slate-700 max-w-fit font-medium">
                            <MdSchool className="text-blue-600" size={13} />
                            {child.name} <span className="text-slate-400 font-normal">({child.grade})</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">No linked students</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800">{parent.route}</div>
                    <div className="flex items-center gap-1 text-blue-600 font-semibold text-[11px] mt-0.5">
                      <MdDirectionsBus size={13} />
                      <span>{parent.bus}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-slate-400">
                      <button
                        type="button"
                        onClick={() => onViewCredentials && onViewCredentials(parent)}
                        className="p-1 rounded-lg hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        title="View App Login Credentials"
                      >
                        <MdVpnKey size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditParent && onEditParent(parent)}
                        className="p-1 rounded-lg hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                        title="Edit Parent"
                      >
                        <MdEdit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewParent && onViewParent(parent)}
                        className="p-1 rounded-lg hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                        title="View Details"
                      >
                        <MdVisibility size={16} />
                      </button>
                      {onDeleteParent && (
                        <button
                          type="button"
                          onClick={() => onDeleteParent(parent)}
                          className="p-1 rounded-lg hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Parent"
                        >
                          <MdDeleteOutline size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 text-xs font-normal">
                  No parents found matching the specified search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Footer */}
      <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Showing <span className="font-semibold text-slate-700">{filteredParents.length > 0 ? startIndex + 1 : 0}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredParents.length}</span> parents
        </div>
        <div className="inline-flex items-center gap-1.5 font-medium">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setActivePage((prev) => Math.max(1, prev - 1))}
            className="w-7 h-7 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            title="Previous Page"
          >
            <MdChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setActivePage(page)}
              className={`w-7 h-7 rounded-lg text-xs transition cursor-pointer font-semibold ${
                currentPage === page
                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setActivePage((prev) => Math.min(totalPages, prev + 1))}
            className="w-7 h-7 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            title="Next Page"
          >
            <MdChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default ParentsTableSection;
