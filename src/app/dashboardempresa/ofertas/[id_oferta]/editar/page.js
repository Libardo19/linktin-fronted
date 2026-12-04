import OfertaForm from '@/components/linktin/OfertaForm'

export default async function EditarOfertaPage({ params }) {
  const { id_oferta } = await params
  return <OfertaForm key={id_oferta} ofertaId={id_oferta} />
}
