import { supabase } from '../lib/supabase';

export const albumService = {
    // Get all albums with producer info
    async getAlbums() {
        const { data, error } = await supabase
            .from('albums')
            .select(`
        *,
        producer:profiles!albums_producer_id_fkey(name),
        photos(*)
      `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    // Get single album with photos
    async getAlbum(albumId: string) {
        const { data, error } = await supabase
            .from('albums')
            .select(`
        *,
        producer:profiles!albums_producer_id_fkey(name),
        photos(*)
      `)
            .eq('id', albumId)
            .single();

        if (error) throw error;
        return data;
    },

    // Create album
    async createAlbum(producerId: string, albumData: {
        title: string;
        description: string;
        event_date: string;
        default_price: number;
        tags: string[];
    }) {
        const { data, error } = await supabase
            .from('albums')
            .insert({
                producer_id: producerId,
                ...albumData,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Delete album
    async deleteAlbum(albumId: string) {
        const { error } = await supabase
            .from('albums')
            .delete()
            .eq('id', albumId);

        if (error) throw error;
    },

    // Upload photo to storage
    async uploadPhoto(file: File, albumId: string) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${albumId}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('photos')
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false,
            });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
            .from('photos')
            .getPublicUrl(fileName);

        return {
            storage_path: fileName,
            public_url: publicUrl,
        };
    },

    // Add photo to album
    async addPhotoToAlbum(albumId: string, photoData: {
        url: string;
        storage_path?: string;
        title?: string;
        price: number;
    }) {
        // Check if this is the first photo (make it cover)
        const { data: existingPhotos } = await supabase
            .from('photos')
            .select('id')
            .eq('album_id', albumId);

        const isCover = !existingPhotos || existingPhotos.length === 0;

        const { data, error } = await supabase
            .from('photos')
            .insert({
                album_id: albumId,
                ...photoData,
                is_cover: isCover,
            })
            .select()
            .single();

        if (error) throw error;

        // Update album cover if this is the cover photo
        if (isCover) {
            await supabase
                .from('albums')
                .update({ cover_photo_url: photoData.url })
                .eq('id', albumId);
        }

        return data;
    },

    // Get producer's albums
    async getProducerAlbums(producerId: string) {
        const { data, error } = await supabase
            .from('albums')
            .select(`
        *,
        photos(*)
      `)
            .eq('producer_id', producerId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },
};
