import Breadcrumbs from "./breadcrumbs";
import { UserMenu } from "./UserMenu";

export function Header() {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
      <Breadcrumbs />
      <UserMenu />
    </div>
  );
}
