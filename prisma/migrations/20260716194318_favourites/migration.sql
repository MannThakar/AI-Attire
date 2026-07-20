-- CreateTable
CREATE TABLE "favourites" (
    "favourite_id" SERIAL NOT NULL,
    "style_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "favourites_pkey" PRIMARY KEY ("favourite_id")
);

-- AddForeignKey
ALTER TABLE "favourites" ADD CONSTRAINT "favourites_style_id_fkey" FOREIGN KEY ("style_id") REFERENCES "style"("style_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favourites" ADD CONSTRAINT "favourites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
