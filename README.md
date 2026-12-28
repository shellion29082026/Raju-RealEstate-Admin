# Raju Halapur: admin panel and website

Vite, React and TypeScript. Needs Node 22.12 or newer.

    npm install
    npm run dev:admin      # http://localhost:5173
    npm run dev:website    # http://localhost:5174
    npm run build          # output in apps/admin/dist and apps/website/dist

## Demo sign-in

- Admin: any email, any password, then any 6-digit code.
- Website: any 10-digit number starting 6 to 9, then any 6-digit code.
- Code 000000 shows the wrong-code state.

This is not real security. Connect a server before putting the admin panel online.

## Where things are

- `packages/ui`: shared colours, components, sample homes, 3-second splash
- `packages/ui/src/brand.ts`: name and splash length
- `apps/admin`: staff panel, with the splash
- `apps/website`: public site, no splash

## Before launch

All homes, people, payments and AI results are sample data kept in memory, so a refresh resets them. Connect:

1. Sign-in, codes and staff roles
2. Homes, leads, visits and complaints
3. Payments and refunds, with second-person approval enforced on the server
4. A map provider, in place of the drawn map
5. AI search. `readBrief` in `apps/website/src/site.tsx` only matches simple phrases
6. Final privacy notice, terms, refund policy and complaints contact

Serve `index.html` for unknown paths on the website, or refreshing an inner page gives a 404. Pages render in the browser, so add pre-rendering or server rendering for the home and locality pages if Google ranking matters.

Animations follow the device's reduced-motion setting. Building and room pictures are illustrations made for this project. Fonts are under the Open Font License.
