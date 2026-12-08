import { Directory, File, Paths } from 'expo-file-system';

/** Foto guardada en el directorio privado de la app. */
export interface StoredPhoto {
  name: string;
  uri: string;
  modifiedAt: number;
}

// Carpeta propia de la app (documentDirectory/photos). No es la galería del sistema.
const photosDirectory = new Directory(Paths.document, 'photos');

const ensurePhotosDirectory = () => {
  photosDirectory.create({ intermediates: true, idempotent: true });
};

const toStoredPhoto = (file: File): StoredPhoto => ({
  name: file.name,
  uri: file.uri,
  modifiedAt: file.modificationTime ?? 0,
});

/** Copia una foto temporal (caché de la cámara) al directorio de la app. */
export async function savePhotoFile(sourceUri: string): Promise<StoredPhoto> {
  ensurePhotosDirectory();

  const destination = new File(photosDirectory, `photo-${Date.now()}.jpg`);
  await new File(sourceUri).copy(destination);

  return toStoredPhoto(destination);
}

/** Borra una foto del directorio de la app. Lanza si el archivo no existe o no se puede borrar. */
export function deleteStoredPhoto(photo: StoredPhoto): void {
  new File(photo.uri).delete();
}

/** Lista las fotos de la app, de la más reciente a la más antigua. */
export function listStoredPhotos(): StoredPhoto[] {
  ensurePhotosDirectory();

  return photosDirectory
    .list()
    .filter((item): item is File => item instanceof File)
    .map(toStoredPhoto)
    .sort((a, b) => b.modifiedAt - a.modifiedAt);
}
