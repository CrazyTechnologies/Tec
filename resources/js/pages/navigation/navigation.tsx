import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { toast, Toaster } from 'react-hot-toast';
import Select, { SingleValue, StylesConfig } from 'react-select';
import axios from 'axios';

interface Permission {
  id: number;
  name: string;
}

interface NavigationAction {
  id: number;
  permission_action?: Permission;
}

interface Navigation {
  id: number;
  name: string;
  parent_id?: number | null;
  children?: Navigation[];
  actions?: NavigationAction[];
  accesses?: { permission_action_id?: number }[];
  parent?: Navigation;
  selected?: boolean;
}

interface Role {
  id: number;
  description: string;
}

interface Props {
  roles: Role[];
}

export default function NavigationPage({ roles }: Props) {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [navigations, setNavigations] = useState<Navigation[]>([]);
  const [loading, setLoading] = useState(false);

  const isDarkMode = document.documentElement.classList.contains('dark');

  const selectStyles: StylesConfig<{ value: number; label: string }, false> = {
    control: (provided) => ({
      ...provided,
      backgroundColor: isDarkMode ? '#374151' : '#fff',
      color: isDarkMode ? '#fff' : '#000',
      borderColor: isDarkMode ? '#4b5563' : '#d1d5db',
      minHeight: '38px',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: isDarkMode ? '#fff' : '#000',
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: isDarkMode ? '#374151' : '#fff',
      color: isDarkMode ? '#fff' : '#000',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused
        ? isDarkMode
          ? '#4b5563'
          : '#d1f5dd'
        : 'transparent',
      color: isDarkMode ? '#fff' : '#000',
      cursor: 'pointer',
    }),
    placeholder: (provided) => ({
      ...provided,
      color: isDarkMode ? '#9ca3af' : '#6b7280',
    }),
  };

  /** Attach parent references to children */
  const setParents = (navs: Navigation[], parent?: Navigation): Navigation[] =>
    navs.map((nav) => ({
      ...nav,
      parent,
      children: nav.children ? setParents(nav.children, nav) : [],
    }));

  /** ✅ Correctly mark all selected navigations, including parents recursively */
  const markSelectedNavigations = (navs: Navigation[]): Navigation[] => {
    return navs.map((nav) => {
      const children = nav.children ? markSelectedNavigations(nav.children) : [];
      const hasOwnAccess = (nav.accesses && nav.accesses.length > 0) || false;
      const hasChildAccess = children.some((child) => child.selected);
      const selected = hasOwnAccess || hasChildAccess;
      return { ...nav, selected, children };
    });
  };

  /** Load navigations when role changes */
  useEffect(() => {
    if (!selectedRole) {
      setNavigations([]);
      return;
    }

    setLoading(true);
    axios
      .get(`/navigations/role/${selectedRole.id}`)
      .then((res) => {
        let loaded = setParents(res.data.data);
        loaded = markSelectedNavigations(loaded);
        setNavigations(loaded);
      })
      .catch(() => toast.error('Failed to load navigations'))
      .finally(() => setLoading(false));
  }, [selectedRole]);

  /** ✅ Properly calculate checkbox state (checked/indeterminate) */
  const getNavCheckState = (nav: Navigation): boolean | 'indeterminate' => {
    const selfChecked =
      nav.selected ||
      (nav.accesses && nav.accesses.length > 0) ||
      (nav.actions?.some((a) =>
        nav.accesses?.some(
          (acc) => acc.permission_action_id === a.permission_action?.id
        )
      ) ?? false);

    const childrenStates = nav.children?.map(getNavCheckState) ?? [];

    const anyChildTrue = childrenStates.some((c) => c === true);
    const anyChildIndet = childrenStates.some((c) => c === 'indeterminate');

    if (anyChildIndet) return 'indeterminate';
    if (anyChildTrue && !childrenStates.every((c) => c === true)) return 'indeterminate';
    if (anyChildTrue || selfChecked) return true;

    return false;
  };

  /** Toggle navigation and its children */
  const toggleNavigation = (nav: Navigation, checked: boolean) => {
    nav.selected = checked;
    nav.accesses = checked
      ? nav.actions?.map((a) => ({
          permission_action_id: a.permission_action?.id,
        })) ?? []
      : [];
    nav.children?.forEach((child) => toggleNavigation(child, checked));
    updateParentsUp(nav.parent);
    setNavigations([...navigations]);
  };

  /** Toggle specific permission */
  const togglePermission = (nav: Navigation, permId: number, checked: boolean) => {
    if (!nav.accesses) nav.accesses = [];
    if (checked) {
      if (!nav.accesses.some((a) => a.permission_action_id === permId)) {
        nav.accesses.push({ permission_action_id: permId });
      }
    } else {
      nav.accesses = nav.accesses.filter((a) => a.permission_action_id !== permId);
    }
    updateParentsUp(nav.parent);
    setNavigations([...navigations]);
  };

  /** Update parent selection recursively */
  const updateParentsUp = (nav?: Navigation) => {
    if (!nav) return;
    const anyChildChecked = nav.children?.some(
      (c) => getNavCheckState(c) === true || getNavCheckState(c) === 'indeterminate'
    );
    const anyActionChecked = nav.actions?.some((a) =>
      nav.accesses?.some((acc) => acc.permission_action_id === a.permission_action?.id)
    );
    nav.selected = anyChildChecked || anyActionChecked;
    updateParentsUp(nav.parent);
  };

  /** Save selections */
  const handleSave = () => {
    if (!selectedRole) {
      toast.error('Please select a role first');
      return;
    }

    const collectNavigations = (navs: Navigation[]): { id: number; permissions: number[] }[] => {
      let collected: { id: number; permissions: number[] }[] = [];

      navs.forEach((nav) => {
        const isSelected = nav.selected || (nav.accesses && nav.accesses.length > 0);
        if (isSelected) {
          const permissions =
            nav.actions
              ?.filter((a) =>
                nav.accesses?.some(
                  (acc) => acc.permission_action_id === a.permission_action?.id
                )
              )
              .map((a) => a.permission_action!.id) ?? [];
          collected.push({ id: nav.id, permissions });
        }
        if (nav.children && nav.children.length > 0) {
          collected = collected.concat(collectNavigations(nav.children));
        }
      });

      return collected;
    };

    const payload = collectNavigations(navigations);
    if (payload.length === 0) {
      toast.error('No navigations selected');
      return;
    }

    router.post(
      '/navigations/role/save',
      { role_id: selectedRole.id, navigations: payload },
      {
        onSuccess: () => toast.success('Navigation access saved successfully'),
        onError: () => toast.error('Failed to save navigation access'),
      }
    );
  };

  /** Render navigation tree recursively */
  const renderNavigation = (nav: Navigation, level = 0): React.ReactNode => {
    const state = getNavCheckState(nav);

    return (
      <div key={nav.id} className="mt-2" style={{ marginLeft: `${level * 24}px` }}>
        {/* Parent navigation */}
        <div className="flex items-center gap-2 group hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded">
          <input
            type="checkbox"
            checked={state === true}
            ref={(el) => {
              if (el) el.indeterminate = state === 'indeterminate';
            }}
            onChange={(e) => toggleNavigation(nav, e.target.checked)}
            className="w-4 h-4 accent-[#008080] rounded border-[#008080] bg-transparent cursor-pointer"
          />
          <span className="font-medium text-gray-800 dark:text-gray-200">{nav.name}</span>
        </div>

        {/* Actions / Permissions */}
        {nav.actions && nav.actions.length > 0 && (
          <div className="ml-8 mt-1 flex flex-wrap gap-4">
            {nav.actions.map(
              (a) =>
                a.permission_action && (
                  <label
                    key={a.permission_action.id}
                    className="flex items-center gap-2 text-sm cursor-pointer hover:text-[#008080] dark:hover:text-[#00cccc]"
                  >
                    <Checkbox
                      checked={!!nav.accesses?.some(
                        (acc) => acc.permission_action_id === a.permission_action!.id
                      )}
                      onCheckedChange={(c) =>
                        togglePermission(nav, a.permission_action!.id, c === true)
                      }
                      className="border-[#008080] rounded cursor-pointer data-[state=checked]:bg-[#008080] data-[state=checked]:border-[#008080]"
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      {a.permission_action.name}
                    </span>
                  </label>
                )
            )}
          </div>
        )}

        {/* Child navigations */}
        {nav.children && nav.children.length > 0 && (
          <div className="ml-6 mt-2 border-l border-gray-200 dark:border-gray-700 pl-4">
            {nav.children.map((child) => renderNavigation(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <AppLayout breadcrumbs={[{ title: 'Navigation', href: '/navigations' }]}>
      <Toaster position="top-right" />
      <Head title="Navigation" />

      <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
        {/* Role selector */}
        <div className="mb-6 w-full md:w-80">
          <label className="block mb-2 font-semibold text-gray-800 dark:text-gray-100">
            Select Role
          </label>
          <Select
            options={roles.map((r) => ({ value: r.id, label: r.description }))}
            value={
              selectedRole
                ? { value: selectedRole.id, label: selectedRole.description }
                : null
            }
            onChange={(val: SingleValue<{ value: number; label: string }>) =>
              setSelectedRole(val ? roles.find((r) => r.id === val.value) ?? null : null)
            }
            isSearchable
            placeholder="Choose a role..."
            styles={selectStyles}
          />
        </div>

        {/* Navigation tree */}
        {loading ? (
          <div className="flex justify-center items-center py-10">
            <Spinner className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-2">{navigations.map((nav) => renderNavigation(nav))}</div>
        )}

        {/* Save button */}
        <div className="flex justify-end mt-10">
          <Button
            onClick={handleSave}
            disabled={!selectedRole}
            className={`px-6 py-2 text-white rounded-lg ${
              selectedRole
                ? 'bg-[#008080] hover:bg-[#006666] cursor-pointer'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Save
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
