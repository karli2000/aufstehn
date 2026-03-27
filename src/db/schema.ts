import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  varchar,
  pgEnum,
  primaryKey,
} from "drizzle-orm/pg-core";

export const postTypeEnum = pgEnum("post_type", [
  "blog",
  "action",
  "page",
  "share",
  "verharmlosungsradar",
]);

export const postStatusEnum = pgEnum("post_status", [
  "draft",
  "published",
]);

export const campaignStatusEnum = pgEnum("campaign_status", [
  "active",
  "completed",
]);

// Categories (supports subcategories via parentId)
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tags
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
});

// Authors
export const authors = pgTable("authors", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  bio: text("bio"),
  imageUrl: text("image_url"),
});

// Posts (blog posts, actions, pages, share pages, verharmlosungsradar)
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  featuredImageUrl: text("featured_image_url"),
  type: postTypeEnum("type").notNull().default("blog"),
  status: postStatusEnum("status").notNull().default("published"),
  authorId: integer("author_id").references(() => authors.id),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  metaDescription: text("meta_description"),
  wpOriginalUrl: text("wp_original_url"),
});

// Post <-> Category (many-to-many)
export const postCategories = pgTable(
  "post_categories",
  {
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.postId, t.categoryId] })]
);

// Post <-> Tag (many-to-many)
export const postTags = pgTable(
  "post_tags",
  {
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.postId, t.tagId] })]
);

// Team members (for about page)
export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 255 }),
  title: varchar("title", { length: 255 }),
  bio: text("bio"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").default(0),
});

// FAQ items
export const faqItems = pgTable("faq_items", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").default(0),
});

// Campaigns (active actions shown on homepage/aktionen)
export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  description: text("description"),
  featuredImageUrl: text("featured_image_url"),
  status: campaignStatusEnum("status").notNull().default("active"),
  externalUrl: text("external_url"),
  topicCategory: varchar("topic_category", { length: 255 }),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Media tracking (WordPress URL -> Vercel Blob URL mapping)
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  originalUrl: text("original_url").notNull(),
  blobUrl: text("blob_url").notNull(),
  altText: text("alt_text"),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Site settings (key-value store for global config)
export const settings = pgTable("settings", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
