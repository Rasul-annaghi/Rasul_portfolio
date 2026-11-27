import { Edit3, Eye, Inbox, RefreshCw } from 'lucide-react';

interface AdminBarProps {
  editMode: boolean;
  unreadMessagesCount: number;
  isSeeding: boolean;
  onToggleEditMode: () => void;
  onEditProfile: () => void;
  onOpenInbox: () => void;
  onSeedMissing: () => void;
}

export function AdminBar({
  editMode,
  unreadMessagesCount,
  isSeeding,
  onToggleEditMode,
  onEditProfile,
  onOpenInbox,
  onSeedMissing,
}: AdminBarProps) {
  return (
    <div
      role="region"
      aria-label="Administrator controls"
      className="bg-[#F3F2EC] border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-[#4B4B47]">
          <span className="font-medium text-[#111111]">Admin Workspace</span>
          <span aria-hidden="true">·</span>
          <span>{editMode ? 'Edit mode active' : 'Viewing as visitor'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              editMode
                ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                : 'bg-white text-[#111111] border border-[#CFCCC0] hover:border-[#111111]'
            }`}
          >
            {editMode ? (
              <>
                <Eye className="w-4 h-4" aria-hidden="true" />
                Exit edit mode
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4" aria-hidden="true" />
                Enable edit mode
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Edit hero & about
          </button>

          <button
            type="button"
            onClick={onOpenInbox}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Inbox className="w-4 h-4" aria-hidden="true" />
            Messages{unreadMessagesCount > 0 ? ` (${unreadMessagesCount})` : ''}
          </button>

          <button
            type="button"
            onClick={onSeedMissing}
            disabled={isSeeding}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#4B4B47] bg-white border border-[#E5E3DA] hover:border-[#111111] hover:text-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} aria-hidden="true" />
            {isSeeding ? 'Syncing...' : 'Seed empty sections'}
          </button>
        </div>
      </div>
    </div>
  );
}
