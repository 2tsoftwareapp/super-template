import { HttpStatus, Inject, Injectable } from "@nestjs/common";

import { DatabaseService } from "../../shared/database.service";
import { AppError, ERROR_CODES } from "../../shared/errors";
import { FilesService } from "../files/files.service";
import { UsersRepository } from "./users.repository";
import { assertNotSelf } from "./users.service";

/**
 * User deletion touches three stores: file metadata rows, the stored bytes and
 * the user row itself (which cascades sessions, resets and notifications).
 * Metadata goes first inside one transaction; bytes are unlinked after commit
 * because a failed unlink only leaks disk.
 */
@Injectable()
export class UserRemovalService {
  constructor(
    @Inject(UsersRepository) private readonly users: UsersRepository,
    @Inject(FilesService) private readonly files: FilesService,
    @Inject(DatabaseService) private readonly database: DatabaseService,
  ) {}

  async remove(actorId: string, userId: string): Promise<void> {
    assertNotSelf(actorId, userId, "delete");

    const storageKeys = await this.database.transaction(async () => {
      const keys = await this.files.deleteMetadataForUser(userId);

      if (!(await this.users.remove(userId))) {
        throw new AppError(ERROR_CODES.USER_NOT_FOUND, "User not found", HttpStatus.NOT_FOUND);
      }

      return keys;
    });

    await this.files.removeStoredObjects(storageKeys);
  }
}
