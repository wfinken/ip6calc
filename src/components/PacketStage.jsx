import content from '../data/simpleModeContent.json';
import { PACKET_FIELDS } from '../data/packetFields';

export function PacketStage({ address, field, setField }) {
  return (
    <div className="packet-stage">
      <div className="packet">
        {PACKET_FIELDS.map(([id, name, bits, value]) => (
          <button key={id} type="button" className={`span-${bits}`} aria-pressed={field === id} onClick={() => setField(id)}>
            <small>{name}</small>
            <b>{value(address)}</b>
          </button>
        ))}
      </div>
      <div className="headline small" aria-live="polite">
        <h1>{content[`header_${field}`].title}</h1>
        <p>{content[`header_${field}`].simple_explanation}</p>
      </div>
    </div>
  );
}
