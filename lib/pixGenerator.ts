/**
 * Gerador de Payload PIX (Padrão EMV do Banco Central)
 * 
 * Gera QR Codes PIX compatíveis com o padrão brasileiro
 * incluindo valor da transação e identificador único.
 * 
 * Referência: Especificação PIX - Banco Central do Brasil
 */

interface PixParams {
    pixKey: string;
    merchantName: string;
    merchantCity: string;
    amount: number;
    txid?: string;
    description?: string;
}

/**
 * Gera o payload PIX no formato EMV
 */
export function generatePixPayload(params: PixParams): string {
    const {
        pixKey,
        merchantName,
        merchantCity,
        amount,
        txid = '',
        description = 'Compra LG2 Producoes'
    } = params;

    // Normalizar nome (max 25 caracteres, sem acentos)
    const normalizedName = merchantName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .substring(0, 25)
        .toUpperCase();

    // Normalizar cidade (max 15 caracteres, sem acentos)
    const normalizedCity = merchantCity
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .substring(0, 15)
        .toUpperCase();

    // Formatar valor (2 casas decimais, sem separador de milhares)
    const amountFormatted = amount.toFixed(2);

    // Construir campos do payload
    let payload = '';

    // 00: Payload Format Indicator
    payload += buildEMVField('00', '01');

    // 01: Point of Initiation Method (12 = static, 11 = dynamic)
    payload += buildEMVField('01', '12');

    // 26: Merchant Account Information
    const merchantAccount =
        buildEMVField('00', 'BR.GOV.BCB.PIX') +
        buildEMVField('01', pixKey);
    payload += buildEMVField('26', merchantAccount);

    // 52: Merchant Category Code
    payload += buildEMVField('52', '0000');

    // 53: Transaction Currency (986 = BRL)
    payload += buildEMVField('53', '986');

    // 54: Transaction Amount
    payload += buildEMVField('54', amountFormatted);

    // 58: Country Code
    payload += buildEMVField('58', 'BR');

    // 59: Merchant Name
    payload += buildEMVField('59', normalizedName);

    // 60: Merchant City
    payload += buildEMVField('60', normalizedCity);

    // 62: Additional Data Field
    if (txid || description) {
        let additionalData = '';
        if (txid) {
            additionalData += buildEMVField('05', txid.substring(0, 25));
        }
        if (description) {
            additionalData += buildEMVField('50', description.substring(0, 25));
        }
        payload += buildEMVField('62', additionalData);
    }

    // 63: CRC16 (será calculado e adicionado)
    payload += '6304';

    // Calcular CRC16 e adicionar ao final
    const crc = calculateCRC16(payload);
    payload += crc;

    return payload;
}

/**
 * Constrói um campo no formato EMV
 * ID (2 dígitos) + Length (2 dígitos) + Value
 */
function buildEMVField(id: string, value: string): string {
    const length = value.length.toString().padStart(2, '0');
    return id + length + value;
}

/**
 * Calcula CRC16 CCITT (padrão PIX)
 * Polinômio: 0x1021
 */
function calculateCRC16(payload: string): string {
    const polynomial = 0x1021;
    let crc = 0xFFFF;

    for (let i = 0; i < payload.length; i++) {
        const byte = payload.charCodeAt(i);
        crc ^= (byte << 8);

        for (let j = 0; j < 8; j++) {
            if ((crc & 0x8000) !== 0) {
                crc = (crc << 1) ^ polynomial;
            } else {
                crc = crc << 1;
            }
        }
    }

    crc = crc & 0xFFFF;
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Valida se um payload PIX é válido
 */
export function validatePixPayload(payload: string): boolean {
    if (!payload || payload.length < 100) return false;

    // Extrair CRC fornecido
    const providedCRC = payload.slice(-4);

    // Recalcular CRC
    const payloadWithoutCRC = payload.slice(0, -4);
    const calculatedCRC = calculateCRC16(payloadWithoutCRC);

    return providedCRC === calculatedCRC;
}

/**
 * Gera URL do QR Code a partir do payload
 */
export function generatePixQRCodeUrl(payload: string, size: number = 200): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(payload)}`;
}

/**
 * Formata chave PIX para exibição
 */
export function formatPixKey(pixKey: string): string {
    // CPF: 000.000.000-00
    if (/^\d{11}$/.test(pixKey)) {
        return pixKey.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }

    // CNPJ: 00.000.000/0000-00
    if (/^\d{14}$/.test(pixKey)) {
        return pixKey.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }

    // Telefone: (00) 00000-0000
    if (/^\d{11}$/.test(pixKey)) {
        return pixKey.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }

    // Email ou chave aleatória: retornar como está
    return pixKey;
}
