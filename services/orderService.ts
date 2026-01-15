import { supabase } from '../lib/supabase';
import { CartItem } from '../types';

export const orderService = {
    // Create order
    async createOrder(userId: string, items: CartItem[], total: number) {
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
                user_id: userId,
                total,
                status: 'PENDING',
            })
            .select()
            .single();

        if (orderError) throw orderError;

        // Insert order items
        const orderItems = items.map(item => ({
            order_id: order.id,
            photo_id: item.photoId,
            album_id: item.albumId,
            title: item.title,
            price: item.price,
            url: item.url,
        }));

        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) throw itemsError;

        return order;
    },

    // Get user orders
    async getUserOrders(userId: string) {
        const { data, error } = await supabase
            .from('orders')
            .select(`
        *,
        order_items(*)
      `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    // Mark order as paid
    async markOrderPaid(orderId: string, paymentProof?: string) {
        const { data, error } = await supabase
            .from('orders')
            .update({
                status: 'PAID',
                payment_proof: paymentProof,
            })
            .eq('id', orderId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Get purchased photos for user
    async getPurchasedPhotos(userId: string) {
        const { data, error } = await supabase
            .from('order_items')
            .select(`
        *,
        order:orders!inner(user_id, status)
      `)
            .eq('order.user_id', userId)
            .eq('order.status', 'PAID');

        if (error) throw error;
        return data;
    },

    // Upload payment proof
    async uploadPaymentProof(file: File, orderId: string) {
        const fileExt = file.name.split('.').pop();
        const fileName = `payment-proofs/${orderId}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('payments')
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: true,
            });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
            .from('payments')
            .getPublicUrl(fileName);

        return publicUrl;
    },

    // Get producer sales stats
    async getProducerStats(producerId: string) {
        // Get all albums by producer
        const { data: albums } = await supabase
            .from('albums')
            .select('id')
            .eq('producer_id', producerId);

        if (!albums) return { sales: 0, revenue: 0, pending: 0 };

        const albumIds = albums.map(a => a.id);

        // Get all paid order items for these albums
        const { data: orderItems } = await supabase
            .from('order_items')
            .select(`
        price,
        order:orders!inner(status)
      `)
            .in('album_id', albumIds)
            .eq('order.status', 'PAID');

        if (!orderItems) return { sales: 0, revenue: 0, pending: 0 };

        const totalRevenue = orderItems.reduce((sum, item) => sum + Number(item.price), 0);
        const platformFee = 0.075; // 7.5%
        const netRevenue = totalRevenue * (1 - platformFee);

        return {
            sales: orderItems.length,
            revenue: netRevenue,
            pending: netRevenue, // Simplified - in real app, check payout status
        };
    },
};
