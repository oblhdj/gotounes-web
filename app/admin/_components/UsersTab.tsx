import { toggleUserBanAction, toggleUserRoleAction } from "../actions";
import { banClass, formatDate, roleClass } from "../helpers";
import type { UserRow } from "../types";
import { Pagination } from "./Pagination";

export function UsersTab({
  users,
  page,
  count,
  totalPages,
}: {
  users: UserRow[];
  page: number;
  count: number;
  totalPages: number;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#17323a]">Users</h2>
          <p className="text-sm text-zinc-600">All profiles, with ban and role controls.</p>
        </div>
        <p className="text-sm text-zinc-600">Page {page} of {totalPages}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-black/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-4 py-3">Avatar</th>
              <th className="px-4 py-3">Display Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Banned</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {users.length ? users.map((userRow) => (
              <tr key={userRow.id} className="align-top">
                <td className="px-4 py-3">
                  {userRow.avatar_url ? (
                    <img src={userRow.avatar_url} alt={userRow.display_name ?? userRow.email} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-600">
                      {(userRow.display_name || userRow.email || "?").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-[#17323a]">{userRow.display_name || "Unnamed"}</td>
                <td className="px-4 py-3 text-zinc-700">{userRow.email}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${roleClass(userRow.role)}`}>
                    {userRow.role || "user"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${banClass(userRow.is_banned)}`}>
                    {userRow.is_banned ? "Banned" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-600">{formatDate(userRow.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <form action={toggleUserBanAction}>
                      <input type="hidden" name="id" value={userRow.id} />
                      <button className="rounded-full bg-zinc-100 px-3 py-1.5 font-medium text-zinc-800 hover:bg-zinc-200" type="submit">
                        {userRow.is_banned ? "Unban" : "Ban"}
                      </button>
                    </form>
                    <form action={toggleUserRoleAction}>
                      <input type="hidden" name="id" value={userRow.id} />
                      <button className="rounded-full bg-indigo-100 px-3 py-1.5 font-medium text-indigo-800 hover:bg-indigo-200" type="submit">
                        {userRow.role === "admin" ? "Remove Admin" : "Make Admin"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={7}>No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination tab="users" page={page} count={count} totalPages={totalPages} />
    </section>
  );
}
