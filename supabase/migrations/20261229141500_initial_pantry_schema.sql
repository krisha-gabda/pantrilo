-- Pantrilo MVP schema
-- Apply to a Supabase project with Supabase Auth enabled.
-- All user-owned records are isolated with Row Level Security (RLS).

-- ---------------------------------------------------------------------------
-- 1. User preferences
-- ---------------------------------------------------------------------------

create table public.user_preferences (
    user_id uuid primary key references auth.users (id) on delete cascade,
    household_size integer not null default 1,
    dietary_preferences text[] not null default '{}',
    allergies text[] not null default '{}',
    disliked_ingredients text[] not null default '{}',
    preferred_cuisines text[] not null default '{}',
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint user_preferences_household_size_positive
        check (household_size > 0)
);

-- ---------------------------------------------------------------------------
-- 2. Receipts and extracted receipt line items
-- ---------------------------------------------------------------------------

create table public.receipts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    image_path text not null,
    merchant_name text,
    purchased_at date,
    total_amount numeric(12, 2),
    status text not null default 'uploaded',
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint receipts_image_path_not_blank
        check (length(btrim(image_path)) > 0),
    constraint receipts_total_amount_non_negative
        check (total_amount is null or total_amount >= 0),
    constraint receipts_status_valid
        check (status in ('uploaded', 'processing', 'needs_review', 'confirmed', 'failed'))
);

create table public.receipt_items (
    id uuid primary key default gen_random_uuid(),
    receipt_id uuid not null references public.receipts (id) on delete cascade,
    item_name text not null,
    quantity numeric(12, 3) not null default 1,
    unit text not null default 'item',
    unit_price numeric(12, 2),
    line_total numeric(12, 2),
    created_at timestamptz not null default pg_catalog.now(),
    constraint receipt_items_name_not_blank
        check (length(btrim(item_name)) > 0),
    constraint receipt_items_quantity_positive
        check (quantity > 0),
    constraint receipt_items_unit_not_blank
        check (length(btrim(unit)) > 0),
    constraint receipt_items_unit_price_non_negative
        check (unit_price is null or unit_price >= 0),
    constraint receipt_items_line_total_non_negative
        check (line_total is null or line_total >= 0)
);

create index receipts_user_created_idx
    on public.receipts (user_id, created_at desc);

create index receipt_items_receipt_idx
    on public.receipt_items (receipt_id);

-- ---------------------------------------------------------------------------
-- 3. Current pantry inventory
-- ---------------------------------------------------------------------------

create table public.pantry_items (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    name text not null,
    quantity numeric(12, 3) not null,
    unit text not null default 'item',
    category text,
    purchased_on date,
    expires_on date,
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint pantry_items_name_not_blank
        check (length(btrim(name)) > 0),
    constraint pantry_items_quantity_positive
        check (quantity > 0),
    constraint pantry_items_unit_not_blank
        check (length(btrim(unit)) > 0),
    constraint pantry_items_category_not_blank
        check (category is null or length(btrim(category)) > 0)
);

create index pantry_items_user_expiry_idx
    on public.pantry_items (user_id, expires_on);

create index pantry_items_user_name_idx
    on public.pantry_items (user_id, name);

-- ---------------------------------------------------------------------------
-- 4. Recipes and their ingredients
-- ---------------------------------------------------------------------------

create table public.recipes (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    name text not null,
    description text,
    instructions text not null,
    prep_time_minutes integer,
    servings integer not null default 1,
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint recipes_name_not_blank
        check (length(btrim(name)) > 0),
    constraint recipes_instructions_not_blank
        check (length(btrim(instructions)) > 0),
    constraint recipes_prep_time_non_negative
        check (prep_time_minutes is null or prep_time_minutes >= 0),
    constraint recipes_servings_positive
        check (servings > 0)
);

create table public.recipe_ingredients (
    id uuid primary key default gen_random_uuid(),
    recipe_id uuid not null references public.recipes (id) on delete cascade,
    ingredient_name text not null,
    quantity numeric(12, 3),
    unit text,
    is_optional boolean not null default false,
    constraint recipe_ingredients_name_not_blank
        check (length(btrim(ingredient_name)) > 0),
    constraint recipe_ingredients_quantity_positive
        check (quantity is null or quantity > 0),
    constraint recipe_ingredients_unit_not_blank
        check (unit is null or length(btrim(unit)) > 0)
);

create index recipes_user_name_idx
    on public.recipes (user_id, name);

create index recipe_ingredients_recipe_idx
    on public.recipe_ingredients (recipe_id);

-- ---------------------------------------------------------------------------
-- 5. Meal plans and scheduled meals
-- ---------------------------------------------------------------------------

create table public.meal_plans (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    name text not null default 'Weekly meal plan',
    starts_on date not null,
    ends_on date not null,
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint meal_plans_name_not_blank
        check (length(btrim(name)) > 0),
    constraint meal_plans_date_range_valid
        check (ends_on >= starts_on)
);

create table public.planned_meals (
    id uuid primary key default gen_random_uuid(),
    meal_plan_id uuid not null references public.meal_plans (id) on delete cascade,
    recipe_id uuid not null references public.recipes (id) on delete cascade,
    planned_for date not null,
    meal_type text not null,
    servings numeric(6, 2) not null default 1,
    created_at timestamptz not null default pg_catalog.now(),
    constraint planned_meals_type_valid
        check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
    constraint planned_meals_servings_positive
        check (servings > 0)
);

create index meal_plans_user_dates_idx
    on public.meal_plans (user_id, starts_on, ends_on);

create index planned_meals_plan_date_idx
    on public.planned_meals (meal_plan_id, planned_for);

-- ---------------------------------------------------------------------------
-- 6. Shopping lists and items
-- ---------------------------------------------------------------------------

create table public.shopping_lists (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    meal_plan_id uuid references public.meal_plans (id) on delete set null,
    name text not null default 'Shopping list',
    created_at timestamptz not null default pg_catalog.now(),
    updated_at timestamptz not null default pg_catalog.now(),
    constraint shopping_lists_name_not_blank
        check (length(btrim(name)) > 0)
);

create table public.shopping_list_items (
    id uuid primary key default gen_random_uuid(),
    shopping_list_id uuid not null references public.shopping_lists (id) on delete cascade,
    item_name text not null,
    quantity numeric(12, 3),
    unit text,
    is_checked boolean not null default false,
    created_at timestamptz not null default pg_catalog.now(),
    constraint shopping_list_items_name_not_blank
        check (length(btrim(item_name)) > 0),
    constraint shopping_list_items_quantity_positive
        check (quantity is null or quantity > 0),
    constraint shopping_list_items_unit_not_blank
        check (unit is null or length(btrim(unit)) > 0)
);

create index shopping_lists_user_created_idx
    on public.shopping_lists (user_id, created_at desc);

create index shopping_list_items_list_idx
    on public.shopping_list_items (shopping_list_id);

-- ---------------------------------------------------------------------------
-- 7. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.user_preferences enable row level security;
alter table public.receipts enable row level security;
alter table public.receipt_items enable row level security;
alter table public.pantry_items enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.meal_plans enable row level security;
alter table public.planned_meals enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;

-- Preferences
create policy "Users manage their own preferences"
    on public.user_preferences for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

-- Receipts
create policy "Users manage their own receipts"
    on public.receipts for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

-- Receipt line items: ownership is inherited from the parent receipt.
create policy "Users manage items on their own receipts"
    on public.receipt_items for all
    to authenticated
    using (
        exists (
            select 1 from public.receipts r
            where r.id = receipt_id
              and r.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.receipts r
            where r.id = receipt_id
              and r.user_id = (select auth.uid())
        )
    );

-- Pantry
create policy "Users manage their own pantry items"
    on public.pantry_items for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

-- Recipes
create policy "Users manage their own recipes"
    on public.recipes for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

create policy "Users manage ingredients of their own recipes"
    on public.recipe_ingredients for all
    to authenticated
    using (
        exists (
            select 1 from public.recipes r
            where r.id = recipe_id
              and r.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.recipes r
            where r.id = recipe_id
              and r.user_id = (select auth.uid())
        )
    );

-- Meal plans
create policy "Users manage their own meal plans"
    on public.meal_plans for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

create policy "Users manage meals in their own plans"
    on public.planned_meals for all
    to authenticated
    using (
        exists (
            select 1 from public.meal_plans mp
            join public.recipes r on r.id = planned_meals.recipe_id
            where mp.id = planned_meals.meal_plan_id
              and mp.user_id = (select auth.uid())
              and r.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.meal_plans mp
            join public.recipes r on r.id = planned_meals.recipe_id
            where mp.id = planned_meals.meal_plan_id
              and mp.user_id = (select auth.uid())
              and r.user_id = (select auth.uid())
        )
    );

-- Shopping lists
create policy "Users manage their own shopping lists"
    on public.shopping_lists for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check (
        (select auth.uid()) = user_id
        and (
            meal_plan_id is null
            or exists (
                select 1 from public.meal_plans mp
                where mp.id = meal_plan_id
                  and mp.user_id = (select auth.uid())
            )
        )
    );

create policy "Users manage items on their own shopping lists"
    on public.shopping_list_items for all
    to authenticated
    using (
        exists (
            select 1 from public.shopping_lists sl
            where sl.id = shopping_list_id
              and sl.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.shopping_lists sl
            where sl.id = shopping_list_id
              and sl.user_id = (select auth.uid())
        )
    );

-- ---------------------------------------------------------------------------
-- 8. Grants
-- ---------------------------------------------------------------------------

grant select, insert, update, delete on
    public.user_preferences,
    public.receipts,
    public.receipt_items,
    public.pantry_items,
    public.recipes,
    public.recipe_ingredients,
    public.meal_plans,
    public.planned_meals,
    public.shopping_lists,
    public.shopping_list_items
to authenticated;

revoke all on
    public.user_preferences,
    public.receipts,
    public.receipt_items,
    public.pantry_items,
    public.recipes,
    public.recipe_ingredients,
    public.meal_plans,
    public.planned_meals,
    public.shopping_lists,
    public.shopping_list_items
from anon;

-- ---------------------------------------------------------------------------
-- 9. updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = pg_catalog.now();
    return new;
end;
$$;

create trigger set_user_preferences_updated_at
    before update on public.user_preferences
    for each row execute function public.set_updated_at();

create trigger set_receipts_updated_at
    before update on public.receipts
    for each row execute function public.set_updated_at();

create trigger set_pantry_items_updated_at
    before update on public.pantry_items
    for each row execute function public.set_updated_at();

create trigger set_recipes_updated_at
    before update on public.recipes
    for each row execute function public.set_updated_at();

create trigger set_meal_plans_updated_at
    before update on public.meal_plans
    for each row execute function public.set_updated_at();

create trigger set_shopping_lists_updated_at
    before update on public.shopping_lists
    for each row execute function public.set_updated_at();

revoke all on function public.set_updated_at() from public, anon, authenticated;
