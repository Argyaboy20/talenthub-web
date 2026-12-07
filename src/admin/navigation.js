import {
  CalendarDays,
  FileText,
  Handshake,
  House,
  Images,
  Inbox,
  LayoutDashboard,
  Newspaper,
  Palette,
  ScrollText,
  Settings,
  Tags,
  UserCog,
  Users,
} from '@lucide/vue'

// An item is shown only when the user holds `permission` AND a route named `route` exists.
// Hiding items is cosmetic: the server enforces permissions on every request.
export const NAV_GROUPS = [
  {
    label: null,
    items: [
      { label: 'Dashboard', route: 'admin-dashboard', permission: 'dashboard:read', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Roster',
    items: [
      { label: 'Talents', route: 'admin-talents', permission: 'talent:read', icon: Users },
      { label: 'Categories', route: 'admin-categories', permission: 'category:read', icon: Tags },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'News', route: 'admin-news', permission: 'content:read', icon: Newspaper },
      { label: 'Events', route: 'admin-events', permission: 'content:read', icon: CalendarDays },
      { label: 'Partners', route: 'admin-partners', permission: 'content:read', icon: Handshake },
      { label: 'Media Library', route: 'admin-media', permission: 'media:read', icon: Images },
    ],
  },
  {
    label: 'Business',
    items: [{ label: 'Inquiries', route: 'admin-inquiries', permission: 'inquiry:read', icon: Inbox }],
  },
  {
    label: 'Site',
    items: [
      { label: 'Homepage', route: 'admin-homepage', permission: 'site:read', icon: House },
      { label: 'Pages', route: 'admin-pages', permission: 'site:read', icon: FileText },
      { label: 'Appearance', route: 'admin-appearance', permission: 'site:read', icon: Palette },
      { label: 'Settings', route: 'admin-settings', permission: 'settings:read', icon: Settings },
    ],
  },
  {
    label: 'Access',
    items: [
      { label: 'Users', route: 'admin-users', permission: 'user:read', icon: UserCog },
      { label: 'Audit log', route: 'admin-audit', permission: 'audit:read', icon: ScrollText },
    ],
  },
]